import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract, ContractStatus } from '../contracts/entities/contracts.entity';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { Booking, BookingStatus } from './entities/booking.entity';
import { Event, EventType } from './entities/event.entity';

/**
 * Service gérant la logique métier des événements et du planning.
 * * @description
 * Ce service orchestre la création, la modification et la suppression des séances,
 * ainsi que le système complexe de réservation (gestion des crédits, liste d'attente,
 * et remboursements).
 */
@Injectable()
export class EventsService {
  /** Identifiant du rôle Administrateur */
  private readonly ADMIN_ROLE_ID = 1;
  /** Identifiant du rôle Coach */
  private readonly COACH_ROLE_ID = 2;
  /** Identifiant du rôle Client */
  private readonly CLIENT_ROLE_ID = 3;
  /** Identifiant du rôle Responsable de salle */
  private readonly RESPONSABLE_ROLE_ID = 5;

  /**
   * Constructeur du service EventsService.
   * * @param {Repository<Event>} eventsRepository Dépôt pour les événements (séances).
   * @param {Repository<Booking>} bookingRepository Dépôt pour les réservations.
   * @param {Repository<Contract>} contractRepository Dépôt pour les contrats clients.
   */
  constructor(
    @InjectRepository(Event)
    private readonly eventsRepository: Repository<Event>,
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(Contract)
    private readonly contractRepository: Repository<Contract>,
  ) {}


  /**
   * Crée une nouvelle séance dans le planning.
   * * @description
   * Vérifie la cohérence des dates et gère l'assignation automatique du coach.
   * Si l'utilisateur est Admin/Responsable, il peut assigner un coach tiers, 
   * sinon la séance est assignée à l'utilisateur connecté.
   * * @param {CreateEventDto} createEventDto Données de création de la séance.
   * @param {any} user Utilisateur effectuant l'action (extrait du JWT).
   * @returns {Promise<Event>} La séance créée.
   */
  async create(createEventDto: CreateEventDto, user: any) {
    if (new Date(createEventDto.end_time) <= new Date(createEventDto.start_time)) {
      throw new BadRequestException(
        'La date de fin doit etre apres la date de debut.',
      );
    }

    const roleId = this.getRoleId(user);
    const canAssignCoach =
      roleId === this.ADMIN_ROLE_ID || roleId === this.RESPONSABLE_ROLE_ID;
    const coachId =
      canAssignCoach && createEventDto.coach_id
        ? createEventDto.coach_id
        : user.userId;

    const event = this.eventsRepository.create({
      titre: createEventDto.titre,
      description: createEventDto.description ?? null,
      start_time: new Date(createEventDto.start_time),
      end_time: new Date(createEventDto.end_time),
      type_event: createEventDto.type_event ?? EventType.SEANCE_COLLECTIVE,
      max_participants: createEventDto.max_participants ?? 1,
      lieu: createEventDto.lieu ?? null,
      coach_id: coachId,
      salle_id: createEventDto.salle_id ?? null,
    });

    return this.eventsRepository.save(event);
  }

  /**
   * Récupère toutes les séances selon le rôle de l'utilisateur.
   * * @description
   * - Client : voit les séances disponibles enrichies de son statut de réservation.
   * - Coach : voit uniquement ses propres séances.
   * - Admin/Responsable : voit toutes les séances.
   * * @param {any} user Utilisateur effectuant la requête.
   */
  async findAll(user: any) {
    const roleId = this.getRoleId(user);

    if (roleId === this.CLIENT_ROLE_ID) {
      return this.findClientEvents(user.userId);
    }
    const where =
      roleId === this.COACH_ROLE_ID ? { coach_id: user.userId } : undefined;

    return this.eventsRepository.find({
      where,
      relations: ['coach', 'bookings'],
      order: { start_time: 'ASC' },
    });
  }

  /**
   * Récupère les détails d'une séance précise.
   * * @param {number} id Identifiant de la séance.
   * @param {any} user Utilisateur effectuant la requête.
   * @returns {Promise<any>} L'objet séance avec ses relations.
   */
  async findOne(id: number, user: any) {
    const roleId = this.getRoleId(user);

    if (roleId === this.CLIENT_ROLE_ID) {
      const clientEvents = await this.findClientEvents(user.userId);
      const event = clientEvents.find((entry) => entry.id === id);

      if (!event) {
        throw new NotFoundException("La seance demandee n'est pas accessible.");
      }

      return event;
    }

    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['coach', 'bookings', 'bookings.client'],
    });

    if (!event) {
      throw new NotFoundException("La seance demandee n'existe pas.");
    }

    return event;
  }

  /**
   * Met à jour les informations d'une séance.
   * * @description
   * Gère les permissions (Coach vs Admin) et force le rechargement des relations
   * après modification (notamment en cas de changement de coach).
   */
  async update(id: number, updateEventDto: UpdateEventDto, user: any) {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['coach'],
    });

    if (!event) {
      throw new NotFoundException("La seance demandee n'existe pas.");
    }

    const roleId = this.getRoleId(user);
    const isPrivileged =
      roleId === this.ADMIN_ROLE_ID || roleId === this.RESPONSABLE_ROLE_ID;

    if (!isPrivileged && event.coach_id !== user.userId) {
      throw new ForbiddenException(
        'Vous ne pouvez modifier que vos propres seances.',
      );
    }

    const nextStart = updateEventDto.start_time
      ? new Date(updateEventDto.start_time)
      : event.start_time;
    const nextEnd = updateEventDto.end_time
      ? new Date(updateEventDto.end_time)
      : event.end_time;

    if (nextEnd <= nextStart) {
      throw new BadRequestException(
        'La date de fin doit etre apres la date de debut.',
      );
    }

    event.titre = updateEventDto.titre ?? event.titre;
    event.description =
      updateEventDto.description !== undefined
        ? updateEventDto.description
        : event.description;
    event.start_time = nextStart;
    event.end_time = nextEnd;
    event.type_event = updateEventDto.type_event ?? event.type_event;
    event.max_participants =
      updateEventDto.max_participants ?? event.max_participants;
    event.lieu =
      updateEventDto.lieu !== undefined ? updateEventDto.lieu : event.lieu;
    event.salle_id =
      updateEventDto.salle_id !== undefined
        ? updateEventDto.salle_id
        : event.salle_id;

    if (isPrivileged && updateEventDto.coach_id !== undefined) {
      event.coach_id = updateEventDto.coach_id;
      event.coach = { id: updateEventDto.coach_id } as any; 
    }


    await this.eventsRepository.save(event);

    return this.findOne(id, user);
  }

  /**
   * Effectue une réservation pour le client connecté.
   */
  async bookForCurrentClient(eventId: number, clientId: number) {
    const booking = await this.book(eventId, clientId);

    return {
      bookingId: booking.id,
      status:
        booking.statut === BookingStatus.LISTE_ATTENTE
          ? 'WAITLISTED'
          : 'CONFIRMED',
    };
  }

  /**
   * Annule la réservation du client connecté.
   */
  async cancelForCurrentClient(eventId: number, clientId: number) {
    await this.cancelBooking(eventId, clientId);
    return { status: 'CANCELLED' };
  }

  /**
   * Action administrative d'ajout d'un client à une séance.
   */
  async addBookingAdmin(eventId: number, clientId: number) {
    const booking = await this.book(eventId, clientId);

    return {
      bookingId: booking.id,
      status:
        booking.statut === BookingStatus.LISTE_ATTENTE
          ? 'WAITLISTED'
          : 'CONFIRMED',
    };
  }

  /**
   * Retire un participant d'une séance (action Coach/Admin).
   * * @description
   * Déclenche le remboursement du crédit si nécessaire et tente de promouvoir 
   * le premier client en liste d'attente.
   */
  async removeBooking(eventId: number, bookingId: number) {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, event_id: eventId },
      relations: ['contract'],
    });

    if (!booking) {
      throw new NotFoundException("La reservation demandee n'existe pas.");
    }

    const previousStatus = booking.statut;
    booking.statut = BookingStatus.ANNULE_COACH;
    await this.bookingRepository.save(booking);

    if (previousStatus === BookingStatus.CONFIRME && booking.contract_id) {
      await this.refundBalance(booking.contract_id);
      await this.promoteNextFromWaitingList(eventId);
    }

    return { status: 'REMOVED' };
  }

  /**
   * Supprime définitivement une séance du planning.
   */
  async remove(id: number, user: any) {
    const event = await this.eventsRepository.findOne({ where: { id } });

    if (!event) {
      throw new NotFoundException("La seance demandee n'existe pas.");
    }

    const roleId = this.getRoleId(user);
    const isPrivileged =
      roleId === this.ADMIN_ROLE_ID || roleId === this.RESPONSABLE_ROLE_ID;

    if (!isPrivileged && event.coach_id !== user.userId) {
      throw new ForbiddenException(
        "Vous n'avez pas les droits pour supprimer cette seance.",
      );
    }

    return this.eventsRepository.remove(event);
  }

  /**
   * Promu manuellement une réservation de la liste d'attente vers la liste confirmée.
   */
  async promoteWaitingBooking(eventId: number, bookingId: number) {
    const event = await this.eventsRepository.findOne({
      where: { id: eventId },
      relations: ['bookings'],
    });

    if (!event) {
      throw new NotFoundException("La seance demandee n'existe pas.");
    }

    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, event_id: eventId },
    });

    if (!booking) {
      throw new NotFoundException('Reservation introuvable.');
    }

    if (booking.statut !== BookingStatus.LISTE_ATTENTE) {
      throw new BadRequestException(
        "Cette reservation n'est pas en liste d'attente.",
      );
    }

    const confirmedCount = (event.bookings ?? []).filter((entry) =>
      [BookingStatus.CONFIRME, BookingStatus.REALISE].includes(entry.statut),
    ).length;

    if (confirmedCount >= (event.max_participants ?? 1)) {
      throw new BadRequestException(
        "Aucune place libre n'est disponible sur ce creneau.",
      );
    }

    const contractIdUsed = await this.validateAndConsumeBalance(
      booking.client_id,
    );
    booking.statut = BookingStatus.CONFIRME;
    booking.contract_id = contractIdUsed;

    return this.bookingRepository.save(booking);
  }

  /**
   * Logique interne de création de réservation.
   * @private
   */
  private async book(eventId: number, clientId: number) {
    const event = await this.eventsRepository.findOne({
      where: { id: eventId },
      relations: ['bookings', 'coach'],
    });

    if (!event) {
      throw new NotFoundException("La seance demandee n'existe pas.");
    }

    if (event.type_event === EventType.INDISPONIBILITE) {
      throw new ForbiddenException("Ce creneau n'est pas reservable.");
    }

    const existingBooking = await this.bookingRepository.findOne({
      where: { event_id: eventId, client_id: clientId },
      order: { id: 'DESC' },
    });

    if (
      existingBooking &&
      ![
        BookingStatus.ANNULE_CLIENT,
        BookingStatus.ANNULE_COACH,
      ].includes(existingBooking.statut)
    ) {
      throw new BadRequestException('Client deja inscrit a cette seance.');
    }

    const confirmedBookings = (event.bookings ?? []).filter((booking) =>
      [BookingStatus.CONFIRME, BookingStatus.REALISE].includes(booking.statut),
    );

    let status = BookingStatus.CONFIRME;
    let contractId: number | null = null;

    if (confirmedBookings.length >= (event.max_participants || 1)) {
      status = BookingStatus.LISTE_ATTENTE;
    } else {
      contractId = await this.validateAndConsumeBalance(clientId);
    }

    if (existingBooking) {
      existingBooking.statut = status;
      existingBooking.contract_id = contractId;
      return this.bookingRepository.save(existingBooking);
    }

    const booking = this.bookingRepository.create({
      event_id: event.id,
      client_id: clientId,
      contract_id: contractId,
      statut: status,
    });

    return this.bookingRepository.save(booking);
  }

  /**
   * Logique interne d'annulation de réservation.
   * @private
   */
  private async cancelBooking(eventId: number, clientId: number) {
    const booking = await this.bookingRepository.findOne({
      where: { event_id: eventId, client_id: clientId },
      order: { id: 'DESC' },
    });

    if (
      !booking ||
      [BookingStatus.ANNULE_CLIENT, BookingStatus.ANNULE_COACH].includes(
        booking.statut,
      )
    ) {
      throw new NotFoundException("Aucune reservation active n'a ete trouvee.");
    }

    const previousStatus = booking.statut;
    booking.statut = BookingStatus.ANNULE_CLIENT;
    await this.bookingRepository.save(booking);

    if (previousStatus === BookingStatus.CONFIRME && booking.contract_id) {
      await this.refundBalance(booking.contract_id);
      await this.promoteNextFromWaitingList(eventId);
    }

    return booking;
  }

  /**
   * Vérifie et consomme un crédit de séance sur le contrat du client.
   * @private
   */
  private async validateAndConsumeBalance(clientId: number) {
    const contracts = await this.contractRepository.find({
      where: { client_id: clientId, statut: ContractStatus.ACTIF },
      relations: ['offer'],
      order: { date_achat: 'DESC' },
    });

    if (!contracts.length) {
      throw new ForbiddenException(
        'Aucun contrat actif trouve. Veuillez souscrire une offre.',
      );
    }

    const now = new Date();

    const activeSubscription = contracts.find(
      (contract) =>
        contract.offer?.type_item === 'abonnement' &&
        (!contract.date_expiration || new Date(contract.date_expiration) > now),
    );

    if (activeSubscription) {
      return activeSubscription.id;
    }

    const activePack = contracts.find(
      (contract) =>
        contract.offer?.type_item === 'pack_seance' &&
        contract.seances_restantes > 0,
    );

    if (!activePack) {
      throw new ForbiddenException(
        'Credit insuffisant : vos packs sont epuises et aucun abonnement actif.',
      );
    }

    activePack.seances_restantes -= 1;

    if (activePack.seances_restantes <= 0) {
      activePack.seances_restantes = 0;
      activePack.statut = ContractStatus.EPUISE;
    }

    await this.contractRepository.save(activePack);
    return activePack.id;
  }

  /**
   * Crédite une séance au pack d'un client (remboursement).
   * @private
   */
  private async refundBalance(contractId: number) {
    const contract = await this.contractRepository.findOne({
      where: { id: contractId },
      relations: ['offer'],
    });

    if (!contract || contract.offer?.type_item !== 'pack_seance') {
      return;
    }

    contract.seances_restantes += 1;

    if (contract.statut === ContractStatus.EPUISE) {
      contract.statut = ContractStatus.ACTIF;
    }

    await this.contractRepository.save(contract);
  }

  /**
   * Tente de confirmer automatiquement le prochain client en liste d'attente.
   * @private
   */
  private async promoteNextFromWaitingList(eventId: number) {
    const waitingBookings = await this.bookingRepository.find({
      where: { event_id: eventId, statut: BookingStatus.LISTE_ATTENTE },
      order: { created_at: 'ASC' },
    });

    for (const waitingBooking of waitingBookings) {
      try {
        const contractId = await this.validateAndConsumeBalance(
          waitingBooking.client_id,
        );
        waitingBooking.statut = BookingStatus.CONFIRME;
        waitingBooking.contract_id = contractId;
        await this.bookingRepository.save(waitingBooking);
        break;
      } catch {
        continue;
      }
    }
  }

  /**
<<<<<<< HEAD
   * Inscrit un client à une séance.
   * * Vérifie si le créneau est un événement de type `INDISPONIBILITE` (non réservable).
   * * Empêche les doublons (un client ne peut pas s'inscrire 2 fois).
   * * **Gestion de la capacité** : Si `nb_inscrits >= max_participants`, le statut passe automatiquement en `LISTE_ATTENTE`.
   * * @param eventId - L'ID de la séance visée.
   * @param clientId - L'ID du client qui s'inscrit.
   * @returns L'entité `Booking` créée avec le statut calculé.
   * @throws ForbiddenException Si le créneau est une indisponibilité ou solde insuffisant.
   * @throws BadRequestException Si le client est déjà inscrit.
>>>>>>> main
=======
   * Formate les séances pour la vue client.
   * @private
>>>>>>> main
   */
  private async findClientEvents(clientId: number) {
    const events = await this.eventsRepository.find({
      relations: ['coach', 'bookings'],
      order: { start_time: 'ASC' },
    });
    return events
      .filter((event) => event.type_event !== EventType.INDISPONIBILITE)
      .map((event) => {
        const activeBookings = (event.bookings ?? []).filter(
          (booking) =>
            ![
              BookingStatus.ANNULE_CLIENT,
              BookingStatus.ANNULE_COACH,
            ].includes(booking.statut),
        );
        const confirmedBookings = activeBookings.filter((booking) =>
          [BookingStatus.CONFIRME, BookingStatus.REALISE].includes(
            booking.statut,
          ),
        );
        const clientBooking = activeBookings.find(
          (booking) => booking.client_id === clientId,
        );

        return {
          id: event.id,
          titre: event.titre,
          title: event.titre,
          description: event.description,
          start_time: event.start_time,
          end_time: event.end_time,
          start_date: event.start_time,
          end_date: event.end_time,
          type_event: event.type_event,
          lieu: event.lieu,
          room_name: event.lieu,
          coach_id: event.coach_id,
          coach_name: event.coach
            ? `${event.coach.prenom} ${event.coach.nom}`
            : null,
          coach: event.coach
            ? {
                id: event.coach.id,
                prenom: event.coach.prenom,
                nom: event.coach.nom,
                email: event.coach.email,
              }
            : null,
          max_participants: event.max_participants ?? 1,
          participants: confirmedBookings.length,
          booking_id: clientBooking?.id ?? null,
          booking_status: clientBooking?.statut ?? null,
          isBooked: Boolean(clientBooking),
          isFull: confirmedBookings.length >= (event.max_participants ?? 1),
        };
      });
  }

  /**
   * Extrait de manière sécurisée l'ID du rôle de l'utilisateur.
   * @private
   */
  private getRoleId(user: any) {
    return Number(user?.role_id ?? user?.role ?? 0);
  }
}