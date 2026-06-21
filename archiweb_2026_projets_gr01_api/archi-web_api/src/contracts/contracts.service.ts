import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BillingService } from '../billing/billing.service';
import { Offer } from '../offers/entities/offer.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { CreateContractDto } from './dto/create-contract.dto';
import { Contract, ContractStatus } from './entities/contracts.entity';

/**
 * Service gérant le cycle de vie des contrats clients.
 * * @description
 * Ce service permet la création de contrats (abonnements ou packs de séances), 
 * la gestion des expirations, la consultation des droits restants et l'annulation 
 * avec impact sur la facturation.
 */
@Injectable()
export class ContractsService {
  /**
   * Constructeur du service ContractsService.
   * * @param {Repository<Contract>} contractRepo Dépôt pour l'entité Contract.
   * @param {Repository<Offer>} offerRepo Dépôt pour l'entité Offer.
   * @param {Repository<User>} userRepo Dépôt pour l'entité User.
   * @param {BillingService} billingService Service de facturation pour la génération des factures liées.
   */
  constructor(
    @InjectRepository(Contract) private contractRepo: Repository<Contract>,
    @InjectRepository(Offer) private offerRepo: Repository<Offer>,
    @InjectRepository(User) private userRepo: Repository<User>,
    private readonly billingService: BillingService,
  ) {}

  /**
   * Crée un nouveau contrat pour un client basé sur une offre du catalogue.
   * * @description
   * Vérifie la validité du client et de l'offre. Calcule automatiquement la date 
   * d'expiration pour les abonnements ou le nombre de crédits pour les packs.
   * Déclenche automatiquement la génération d'une facture associée via le BillingService.
   * * @param {CreateContractDto} dto Données contenant l'ID du client et l'ID de l'offre choisie.
   * @returns {Promise<Contract>} Le contrat créé et sauvegardé.
   * @throws {NotFoundException} Si le client ou l'offre n'existe pas.
   * @throws {BadRequestException} Si l'offre sélectionnée n'est plus active.
   */
  async create(dto: CreateContractDto) {
    const client = await this.userRepo.findOne({ 
      where: { id: dto.client_id } 
    });
    
    if (!client) {
      throw new NotFoundException('Client introuvable.');
    }

    const offer = await this.offerRepo.findOne({ where: { id: dto.item_id } });
    if (!offer) {
      throw new NotFoundException('Offre introuvable.');
    }
    if (!offer.is_active) {
      throw new BadRequestException("Cette offre n'est plus disponible.");
    }

    const contract = new Contract();
    contract.client_id = dto.client_id;
    contract.item_id = dto.item_id;
    contract.statut = ContractStatus.ACTIF;

    if (offer.type_item === 'pack_seance') {
      contract.seances_totales = offer.session_count;
      contract.seances_restantes = offer.session_count;
      contract.date_expiration = null;
    } else if (offer.type_item === 'abonnement') {
      contract.seances_totales = 0;
      contract.seances_restantes = 0;
      if (offer.duree_jours > 0) {
        const expiration = new Date();
        expiration.setDate(expiration.getDate() + offer.duree_jours);
        contract.date_expiration = expiration;
      } else {
        contract.date_expiration = null;
      }
    } else {
      contract.seances_totales = 0;
      contract.seances_restantes = 0;
      contract.date_expiration = null;
    }

    const savedContract = await this.contractRepo.save(contract);
    
    await this.billingService.generateInvoiceForContract(savedContract.id);

    // BASCULE PROSPECT -> CLIENT
    if (client.role_id === 4) { 
      client.role_id = 3; 
      await this.userRepo.save(client); 
    }

    return this.decorateContract(savedContract);
  }

  /**
   * Récupère la liste de tous les contrats du système.
   * * @returns {Promise<Contract[]>} Un tableau de contrats avec leurs relations clients et offres.
   */
  async findAll() {
    return this.contractRepo.find({ relations: ['client', 'offer'] });
  }

  /**
   * Récupère un contrat spécifique par son identifiant.
   * * @description
   * Vérifie également si l'acteur de la requête a le droit d'accéder à ce contrat.
   * * @param {number} id Identifiant unique du contrat.
   * @param {any} [actor] Utilisateur effectuant la requête (pour contrôle de propriété).
   * @returns {Promise<any>} Le contrat décoré avec des alias de propriétés pour le Front-end.
   * @throws {NotFoundException} Si le contrat n'existe pas.
   */
  async findOne(id: number, actor?: any) {
    const contract = await this.contractRepo.findOne({
      where: { id },
      relations: ['client', 'offer'],
    });

    if (!contract) {
      throw new NotFoundException('Contrat introuvable.');
    }

    this.assertClientOwnership(contract.client_id, actor);
    return this.decorateContract(contract);
  }

  /**
   * Liste tous les contrats appartenant à un client spécifique.
   * * @param {number} clientId Identifiant utilisateur du client.
   * @param {any} [actor] Utilisateur effectuant la requête.
   * @returns {Promise<any[]>} Un tableau de contrats décorés, triés par date d'achat décroissante.
   */
  async findByClient(clientId: number, actor?: any) {
    this.assertClientOwnership(clientId, actor);

    const contracts = await this.contractRepo.find({
      where: { client_id: clientId },
      relations: ['client', 'offer'],
      order: { date_achat: 'DESC' },
    });

    return contracts.map((contract) => this.decorateContract(contract));
  }

  /**
   * Annule un contrat actif.
   * * @description
   * Change le statut du contrat en "ANNULE", remet les séances restantes à zéro 
   * et demande l'annulation de la facture associée.
   * * @param {number} id Identifiant unique du contrat à annuler.
   * @returns {Promise<any>} Le contrat mis à jour et décoré.
   * @throws {NotFoundException} Si le contrat n'existe pas.
   */
  async cancel(id: number) {
    const contract = await this.contractRepo.findOne({
      where: { id },
      relations: ['client', 'offer'],
    });

    if (!contract) {
      throw new NotFoundException('Contrat introuvable.');
    }

    contract.statut = ContractStatus.ANNULE;
    contract.seances_restantes = 0;
    const savedContract = await this.contractRepo.save(contract);
    await this.billingService.cancelInvoiceForContract(savedContract.id);
    return this.decorateContract(savedContract);
  }

  /**
   * Assure qu'un client ne peut accéder qu'à ses propres données de contrat.
   * @private
   */
  private assertClientOwnership(targetClientId: number, actor?: any) {
    if (!actor) {
      return;
    }

    const roleId = Number(actor.role_id ?? actor.role ?? 0);
    const actorUserId = Number(actor.userId ?? actor.sub ?? actor.id ?? 0);

    if (roleId === 3 && actorUserId !== targetClientId) {
      throw new ForbiddenException(
        'Vous ne pouvez consulter que vos propres contrats.',
      );
    }
  }

  /**
   * Ajoute des propriétés calculées ou des alias pour faciliter la consommation par le Front-end.
   * * @description
   * Mappe les noms de colonnes de la base de données vers les clés attendues par les composants Angular.
   * @private
   */
  private decorateContract(contract: Contract) {
    return {
      ...contract,
      total_sessions: contract.seances_totales,
      remaining_sessions: contract.seances_restantes,
      sessions_remaining: contract.seances_restantes,
      end_date: contract.date_expiration,
      expires_at: contract.date_expiration,
    };
  }
}