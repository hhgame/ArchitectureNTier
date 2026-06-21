import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { In, Repository } from 'typeorm';
import { Contract, ContractStatus } from '../contracts/entities/contracts.entity';
import { Booking, BookingStatus } from '../events/entities/booking.entity';
import { User } from '../users/entities/user.entity';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Client, ClientLevel } from './entities/client.entity';

/**
 * Service gérant la logique métier des clients (CRM).
 * * @description
 * Ce service assure la gestion complète du cycle de vie des clients, incluant 
 * la création de compte utilisateur, la gestion des profils sportifs, la conformité RGPD 
 * et la détermination automatique du coach référent.
 */
@Injectable()
export class ClientsService {
  /**
   * Constructeur du service ClientsService.
   * * @param {Repository<Client>} clientRepository Dépôt pour les profils clients.
   * @param {Repository<User>} userRepository Dépôt pour les comptes utilisateurs.
   * @param {Repository<Contract>} contractRepository Dépôt pour les contrats.
   * @param {Repository<Booking>} bookingRepository Dépôt pour les réservations.
   */
  constructor(
    @InjectRepository(Client)
    private readonly clientRepository: Repository<Client>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Contract)
    private readonly contractRepository: Repository<Contract>,
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
  ) {}

  /**
   * Crée un nouveau profil Client ainsi que son compte Utilisateur associé.
   * * @description
   * Si aucun mot de passe n'est fourni, génère un mot de passe temporaire aléatoire.
   * Procède au hachage du mot de passe via Bcrypt avant la sauvegarde.
   * Enregistre d'abord l'entité User, puis l'entité Client liée par user_id.
   * * @param {CreateClientDto} createClientDto Données de création du client.
   * @returns {Promise<any>} L'objet client créé avec les infos user et le mot de passe temporaire si applicable.
   * @throws {ConflictException} Si l'email est déjà utilisé par un autre utilisateur.
   * @throws {InternalServerErrorException} En cas d'erreur technique lors de la création.
   */
  async create(createClientDto: CreateClientDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: createClientDto.email },
    });

    if (existingUser) {
      throw new ConflictException(
        `L'email ${createClientDto.email} est deja utilise.`,
      );
    }

    const isPasswordProvided = !!createClientDto.password;
    const plainPassword =
      createClientDto.password || crypto.randomBytes(4).toString('hex');

    const user = this.userRepository.create({
      email: createClientDto.email,
      prenom: createClientDto.prenom,
      nom: createClientDto.nom,
      role_id: createClientDto.role_id || 3,
    });

    const salt = await bcrypt.genSalt();
    user.password_hash = await bcrypt.hash(plainPassword, salt);

    try {
      const savedUser = await this.userRepository.save(user);

      const client = this.clientRepository.create({
        user_id: savedUser.id,
        user: savedUser,
        telephone: createClientDto.telephone,
        adresse: createClientDto.adresse,
        objectifs: createClientDto.objectifs,
        pathologies: createClientDto.pathologies,
        niveau_sportif:
          createClientDto.niveau_sportif || ClientLevel.DEBUTANT,
        salle_id: createClientDto.salle_id,
        coach_id: createClientDto.coach_id,
        rgpd_consent: createClientDto.rgpd_consent ?? true, 
        rgpd_date: new Date(),
      });

      const savedClient = await this.clientRepository.save(client);

      return {
        ...savedClient,
        user: {
          id: savedUser.id,
          nom: savedUser.nom,
          prenom: savedUser.prenom,
          email: savedUser.email,
          role_id: savedUser.role_id,
        },
        temporaryPassword: isPasswordProvided ? null : plainPassword,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException(
        'Erreur lors de la creation du client.',
      );
    }
  }

  /**
   * Récupère la liste de tous les clients enregistrés.
   * * @returns {Promise<Client[]>} Un tableau contenant tous les profils clients avec leurs relations.
   */
  async findAll() {
    return this.clientRepository.find({
      relations: ['user', 'salle', 'coach'],
    });
  }

  /**
   * Récupère les clients rattachés aux salles gérées par un responsable spécifique.
   * * @param {number} responsableId Identifiant de l'utilisateur responsable.
   * @returns {Promise<Client[]>} Liste des clients triés par nom et prénom.
   */
  async findClientsByResponsable(responsableId: number) {
    return this.clientRepository
      .createQueryBuilder('client')
      .leftJoinAndSelect('client.user', 'user')
      .leftJoinAndSelect('client.salle', 'salle')
      .leftJoinAndSelect('client.coach', 'coach')
      .where('salle.responsable_id = :responsableId', { responsableId })
      .orderBy('user.nom', 'ASC')
      .addOrderBy('user.prenom', 'ASC')
      .getMany();
  }

  /**
   * Récupère un profil client par son identifiant utilisateur.
   * * @description
   * Tente d'identifier le coach rattaché au client (soit via le profil, soit via les réservations/contrats).
   * * @param {number} id Identifiant utilisateur du client.
   * @param {any} [actor] Utilisateur effectuant la requête (pour contrôle de sécurité).
   * @returns {Promise<any>} Le profil client complet.
   * @throws {NotFoundException} Si le client n'existe pas.
   */
  async findOne(id: number, actor?: any) {
    this.assertCanAccessClient(id, actor);

    const client = await this.clientRepository.findOne({
      where: { user_id: id },
      relations: ['user', 'salle', 'coach'],
    });

    if (!client) {
      throw new NotFoundException(`Le client avec l'ID ${id} n'existe pas.`);
    }

    const coach = client.coach || (await this.findCoachForClient(id)) || null;

    return {
      ...client,
      coach,
    };
  }

  /**
   * Met à jour les informations d'un client.
   * * @param {number} id Identifiant utilisateur du client.
   * @param {UpdateClientDto} updateClientDto Champs à modifier.
   * @param {any} [actor] Utilisateur effectuant la requête.
   * @returns {Promise<any>} Le profil client mis à jour.
   */
  async update(id: number, updateClientDto: UpdateClientDto, actor?: any) {
    this.assertCanAccessClient(id, actor);

    const client = await this.findRawClient(id);

    if (updateClientDto.telephone !== undefined) {
      client.telephone = updateClientDto.telephone;
    }
    if (updateClientDto.adresse !== undefined) {
      client.adresse = updateClientDto.adresse;
    }
    if (updateClientDto.objectifs !== undefined) {
      client.objectifs = updateClientDto.objectifs;
    }
    if (updateClientDto.pathologies !== undefined) {
      client.pathologies = updateClientDto.pathologies;
    }
    if (updateClientDto.niveau_sportif !== undefined) {
      client.niveau_sportif = updateClientDto.niveau_sportif as ClientLevel;
    }
    if (updateClientDto.salle_id !== undefined) {
      client.salle_id = updateClientDto.salle_id;
    }
    if (updateClientDto.coach_id !== undefined) {
      client.coach_id = updateClientDto.coach_id;
    }

    await this.clientRepository.save(client);
    return this.findOne(id, actor);
  }

  /**
   * Met à jour le consentement RGPD d'un client.
   * * @param {number} userId Identifiant du client.
   * @param {boolean} consent État du consentement.
   * @param {any} [actor] Utilisateur effectuant la requête.
   * @returns {Promise<any>} Le profil mis à jour.
   */
  async updateRgpd(userId: number, consent: boolean, actor?: any) {
    this.assertCanAccessClient(userId, actor);

    const client = await this.findRawClient(userId);
    client.rgpd_consent = consent;
    client.rgpd_date = consent ? new Date() : null;

    await this.clientRepository.save(client);
    return this.findOne(userId, actor);
  }

  /**
   * Vérifie les droits d'accès à un profil client.
   * * @description
   * Empêche un utilisateur avec le rôle "Client" d'accéder à un autre profil que le sien.
   * @private
   */
  private assertCanAccessClient(targetUserId: number, actor?: any) {
    if (!actor) {
      return;
    }

    const actorRoleId = Number(actor.role_id ?? actor.role ?? 0);
    const actorUserId = Number(actor.userId ?? actor.sub ?? actor.id ?? 0);

    if (actorRoleId === 3 && actorUserId !== targetUserId) {
      throw new ForbiddenException(
        'Un client ne peut consulter ou modifier que son propre profil.',
      );
    }
  }

  /**
   * Récupère l'entité Client brute pour modification interne.
   * @private
   */
  private async findRawClient(id: number) {
    const client = await this.clientRepository.findOne({
      where: { user_id: id },
      relations: ['user', 'salle', 'coach'],
    });

    if (!client) {
      throw new NotFoundException(`Le client avec l'ID ${id} n'existe pas.`);
    }

    return client;
  }

  /**
   * Détermine quel coach est rattaché à un client.
   * * @description
   * 1. Cherche la dernière réservation confirmée ou réalisée pour identifier le coach.
   * 2. Si aucune séance n'est trouvée, cherche le coach associé au dernier contrat actif.
   * @private
   */
  private async findCoachForClient(clientId: number) {
    const latestBooking = await this.bookingRepository.findOne({
      where: {
        client_id: clientId,
        statut: In([
          BookingStatus.CONFIRME,
          BookingStatus.LISTE_ATTENTE,
          BookingStatus.REALISE,
        ]),
      },
      relations: ['event', 'event.coach'],
      order: { created_at: 'DESC' },
    });

    if (latestBooking?.event?.coach) {
      return latestBooking.event.coach;
    }

    const contract = await this.contractRepository.findOne({
      where: {
        client_id: clientId,
        statut: ContractStatus.ACTIF,
      },
      relations: ['offer', 'offer.coach'],
      order: { date_achat: 'DESC' },
    });

    if (contract?.offer?.coach) {
      return contract.offer.coach;
    }

    return null;
  }
}