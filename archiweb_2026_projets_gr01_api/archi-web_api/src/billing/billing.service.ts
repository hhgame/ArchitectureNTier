import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract } from '../contracts/entities/contracts.entity';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';

/**
 * Service gérant la facturation et la génération des factures.
 * * @description
 * Ce service centralise la logique métier liée à la création, la consultation,
 * l'annulation et la vérification des factures associées aux contrats des clients.
 */
@Injectable()
export class BillingService {
  /**
   * Constructeur du service BillingService.
   * * @param {Repository<Invoice>} invoiceRepo Dépôt TypeORM pour l'entité Invoice.
   * @param {Repository<Contract>} contractRepo Dépôt TypeORM pour l'entité Contract.
   */
  constructor(
    @InjectRepository(Invoice) private invoiceRepo: Repository<Invoice>,
    @InjectRepository(Contract) private contractRepo: Repository<Contract>,
  ) {}

  /**
   * Génère une nouvelle facture pour un contrat spécifique.
   * * @description
   * Vérifie l'existence du contrat et l'absence de facture préexistante.
   * Calcule les montants HT, TVA et TTC en fonction de l'offre associée au contrat,
   * puis génère une référence unique pour la facture avant de la sauvegarder avec le statut "PAID".
   * * @param {number} contractId L'identifiant unique du contrat à facturer.
   * @returns {Promise<Invoice>} La facture nouvellement créée et sauvegardée.
   * @throws {NotFoundException} Si le contrat spécifié n'existe pas.
   * @throws {ConflictException} Si une facture a déjà été générée pour ce contrat.
   */
  async generateInvoiceForContract(contractId: number): Promise<Invoice> {
    const contract = await this.contractRepo.findOne({
      where: { id: contractId },
      relations: ['offer', 'client'],
    });

    if (!contract) {
      throw new NotFoundException(`Contrat #${contractId} introuvable.`);
    }

    const existing = await this.invoiceRepo.findOne({
      where: { contract: { id: contractId } },
    });
    if (existing) {
      throw new ConflictException(`Une facture existe deja pour le contrat #${contractId}`);
    }

    const offer = contract.offer as any;
    const prixHt = Number(offer.price);
    const tauxTva = Number(offer.taux_tva || 20);

    const montantTva = prixHt * (tauxTva / 100);
    const montantTtc = prixHt + montantTva;

    const invoice = new Invoice();
    invoice.contract = contract;
    invoice.client = contract.client;
    invoice.statut = InvoiceStatus.PAID;
    invoice.montant_ht = Number(prixHt.toFixed(2));
    invoice.montant_tva = Number(montantTva.toFixed(2));
    invoice.montant_ttc = Number(montantTtc.toFixed(2));

    const suffix = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    invoice.reference = `FAC-${new Date().getFullYear()}-${contract.id}-${suffix}`;

    return this.invoiceRepo.save(invoice);
  }

  /**
   * Récupère l'historique complet des factures d'un client.
   * * @description
   * Retourne toutes les factures associées à un client donné, triées par 
   * date d'émission de la plus récente à la plus ancienne, en incluant 
   * les détails du contrat et de l'offre.
   * * @param {number} clientId L'identifiant unique du client.
   * @returns {Promise<Invoice[]>} Un tableau contenant les factures du client.
   */
  async findAllByClient(clientId: number): Promise<Invoice[]> {
    return this.invoiceRepo.find({
      where: { client: { id: clientId } },
      order: { date_emission: 'DESC' },
      relations: ['contract', 'contract.offer'],
    });
  }

  /**
   * Récupère les détails d'une facture spécifique.
   * * @description
   * Cherche une facture par son identifiant et charge les relations
   * associées (client, contrat, offre).
   * * @param {number} id L'identifiant unique de la facture.
   * @returns {Promise<Invoice>} L'objet facture détaillé.
   * @throws {NotFoundException} Si aucune facture ne correspond à l'identifiant.
   */
  async findOne(id: number): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findOne({
      where: { id },
      relations: ['client', 'contract', 'contract.offer'],
    });
    if (!invoice) {
      throw new NotFoundException(`Facture #${id} introuvable.`);
    }
    return invoice;
  }

  /**
   * Annule la facture associée à un contrat spécifique.
   * * @description
   * Cherche s'il existe une facture pour le contrat donné et modifie son
   * statut en "CANCELLED" si elle est trouvée.
   * * @param {number} contractId L'identifiant du contrat lié à la facture.
   * @returns {Promise<Invoice | null>} La facture mise à jour, ou null si aucune facture n'existait.
   */
  async cancelInvoiceForContract(contractId: number): Promise<Invoice | null> {
    const invoice = await this.invoiceRepo.findOne({
      where: { contract: { id: contractId } },
      relations: ['contract'],
    });

    if (!invoice) {
      return null;
    }

    invoice.statut = InvoiceStatus.CANCELLED;
    return this.invoiceRepo.save(invoice);
  }

  /**
   * Vérifie si un contrat a déjà été facturé.
   * * @description
   * Compte le nombre de factures associées à un contrat donné pour 
   * déterminer si la facturation a déjà eu lieu.
   * * @param {number} contractId L'identifiant du contrat à vérifier.
   * @returns {Promise<boolean>} True si une facture existe, False sinon.
   */
  async checkIfInvoiced(contractId: number): Promise<boolean> {
    const count = await this.invoiceRepo.count({
      where: { contract: { id: contractId } },
    });
    return count > 0;
  }
}