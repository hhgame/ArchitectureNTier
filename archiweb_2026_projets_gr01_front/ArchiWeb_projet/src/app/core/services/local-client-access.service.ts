import { Injectable } from '@angular/core';

/**
 * Interface représentant un contrat (abonnement ou pack) stocké localement.
 * * @description
 * Utilisée pour gérer l'état optimiste ou hors-ligne des achats du client 
 * avant leur synchronisation définitive avec le serveur.
 */
interface LocalContract {
  /** Identifiant unique généré localement */
  id: string;
  /** Identifiant du client propriétaire du contrat */
  client_id: number;
  /** Identifiant de l'offre (item) achetée */
  item_id: number;
  /** Statut actuel du contrat (ex: 'actif', 'epuise') */
  statut: string;
  /** Date d'achat au format ISO */
  date_achat: string;
  /** Date d'expiration au format ISO ou null si illimité */
  date_expiration: string | null;
  /** Nombre total de séances prévues dans le pack */
  seances_totales: number;
  /** Nombre de séances restantes à consommer */
  seances_restantes: number;
  /** Alias pour le nombre total de sessions (compatibilité d'interfaces) */
  total_sessions: number;
  /** Alias pour les sessions restantes (compatibilité d'interfaces) */
  remaining_sessions: number;
  /** Alias pour les sessions restantes (compatibilité d'interfaces) */
  sessions_remaining: number;
  /** Alias pour la date de fin (compatibilité d'interfaces) */
  end_date: string | null;
  /** Alias pour la date d'expiration (compatibilité d'interfaces) */
  expires_at: string | null;
  /** Source de création du contrat (toujours 'local_checkout' ici) */
  source: 'local_checkout';
  /** Détails de l'offre rattachée au contrat */
  offer: {
    id: number | null;
    name: string;
    type_item: string | null;
    session_count: number;
    duree_jours: number;
    description?: string | null;
  };
}

/**
 * Interface représentant une réservation de séance stockée localement.
 */
interface LocalBooking {
  /** Identifiant unique généré localement pour la réservation */
  id: string;
  /** Identifiant du client qui a réservé */
  client_id: number;
  /** Identifiant de la séance (événement) réservée */
  event_id: number;
  /** Identifiant du contrat utilisé pour cette réservation (si applicable) */
  contract_id: string | null;
  /** Statut de la réservation */
  statut: 'confirme';
  /** Date de création de la réservation au format ISO */
  created_at: string;
}

/**
 * Service gérant l'état local (optimiste / offline) des accès clients.
 * * @description
 * Ce service permet de stocker dans le `localStorage` les achats récents et 
 * les réservations effectuées par le client. Cela permet de mettre à jour 
 * l'interface instantanément sans attendre la validation du serveur, ou de 
 * gérer des actions en mode dégradé (hors-ligne).
 */
@Injectable({ providedIn: 'root' })
export class LocalClientAccessService {
  /** Clé de stockage pour les contrats locaux */
  private readonly contractsKey = 'pulsefit_local_contracts_v1';
  /** Clé de stockage pour les réservations locales */
  private readonly bookingsKey = 'pulsefit_local_bookings_v1';

  /**
   * Fusionne les contrats provenant de l'API avec les contrats stockés localement.
   * * @param {any[]} apiContracts Liste des contrats renvoyés par le backend.
   * @param {number | null} clientId L'identifiant du client connecté.
   * @returns {any[]} La liste fusionnée des contrats.
   */
  mergeContracts(apiContracts: any[], clientId: number | null) {
    const safeApiContracts = Array.isArray(apiContracts) ? apiContracts : [];

    if (!clientId) {
      return safeApiContracts;
    }

    return [...safeApiContracts, ...this.getLocalContracts(clientId)];
  }

  /**
   * Simule l'achat d'une offre en générant un contrat local.
   * * @param {number} clientId L'identifiant du client acheteur.
   * @param {any} product Les données de l'offre achetée (pack ou abonnement).
   * @returns {LocalContract} Le contrat local créé.
   */
  addPurchasedOffer(clientId: number, product: any) {
    const allContracts = this.readContracts();
    const now = new Date();
    const type = product?.type ?? product?.type_item ?? null;
    const sessionCount = Math.max(
      Number(product?.sessionCount ?? product?.session_count ?? 0) || 0,
      0,
    );
    const durationDays = Math.max(
      Number(product?.durationDays ?? product?.duree_jours ?? 0) || 0,
      0,
    );

    const expiration =
      type === 'abonnement' && durationDays > 0
        ? new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000)
        : null;

    const contract: LocalContract = {
      id: `local-contract-${Date.now()}`,
      client_id: clientId,
      item_id: Number(product?.id ?? 0),
      statut: 'actif',
      date_achat: now.toISOString(),
      date_expiration: expiration ? expiration.toISOString() : null,
      seances_totales: type === 'pack_seance' ? sessionCount : 0,
      seances_restantes: type === 'pack_seance' ? sessionCount : 0,
      total_sessions: type === 'pack_seance' ? sessionCount : 0,
      remaining_sessions: type === 'pack_seance' ? sessionCount : 0,
      sessions_remaining: type === 'pack_seance' ? sessionCount : 0,
      end_date: expiration ? expiration.toISOString() : null,
      expires_at: expiration ? expiration.toISOString() : null,
      source: 'local_checkout',
      offer: {
        id: Number(product?.id ?? 0) || null,
        name: String(product?.name ?? 'Offre locale'),
        type_item: type,
        session_count: sessionCount,
        duree_jours: durationDays,
        description: product?.subtitle ?? product?.description ?? null,
      },
    };

    allContracts.push(contract);
    this.writeContracts(allContracts);
    return contract;
  }

  /**
   * Vérifie si le client a déjà réservé cette séance via le stockage local.
   * * @param {number} eventId L'identifiant de la séance.
   * @param {number | null} clientId L'identifiant du client.
   * @returns {boolean} True si une réservation locale existe.
   */
  hasLocalBooking(eventId: number, clientId: number | null) {
    if (!clientId) {
      return false;
    }

    return this.getLocalBookings(clientId).some(
      (booking) => booking.event_id === Number(eventId),
    );
  }

  /**
   * Ajoute une réservation en local et décrémente le contrat approprié si nécessaire.
   * * @param {number} clientId L'identifiant du client.
   * @param {any} event Les données de l'événement à réserver.
   * @returns Un objet indiquant le succès ou la raison de l'échec.
   */
  addLocalBooking(clientId: number, event: any) {
    const eventId = Number(event?.id ?? 0);
    if (!eventId) {
      return {
        success: false,
        message: "Impossible d'identifier ce creneau localement.",
      };
    }

    if (this.hasLocalBooking(eventId, clientId)) {
      return {
        success: false,
        message: 'Ce creneau est deja enregistre dans votre espace client.',
      };
    }

    const maxParticipants = Number(event?.max_participants ?? 1) || 1;
    const participants = Number(event?.participants ?? 0) || 0;

    if (Boolean(event?.isFull) || participants >= maxParticipants) {
      return {
        success: false,
        message:
          "Ce creneau n'est plus disponible. Les seances completes ne proposent pas de liste d'attente.",
      };
    }

    const contract = this.resolveConsumableContract(clientId);
    if (!contract) {
      return {
        success: false,
        message:
          "Aucun pack ou abonnement local actif n'est disponible pour cette reservation.",
      };
    }

    if (contract.offer.type_item === 'pack_seance') {
      this.updateLocalContract(contract.id, (entry) => {
        const remaining = Math.max(Number(entry.seances_restantes ?? 0) - 1, 0);
        entry.seances_restantes = remaining;
        entry.remaining_sessions = remaining;
        entry.sessions_remaining = remaining;
        if (remaining <= 0) {
          entry.statut = 'epuise';
        }
      });
    }

    const allBookings = this.readBookings();
    allBookings.push({
      id: `local-booking-${Date.now()}`,
      client_id: clientId,
      event_id: eventId,
      contract_id: contract.id,
      statut: 'confirme',
      created_at: new Date().toISOString(),
    });
    this.writeBookings(allBookings);

    return { success: true, message: 'Reservation enregistree localement.' };
  }

  /**
   * Annule une réservation locale et recrédite la séance sur le contrat (si pack).
   * * @param {number} clientId L'identifiant du client.
   * @param {number} eventId L'identifiant de la séance à annuler.
   * @returns {boolean} True si l'annulation a réussi, false sinon.
   */
  cancelLocalBooking(clientId: number, eventId: number) {
    const allBookings = this.readBookings();
    const booking = allBookings.find(
      (entry) =>
        entry.client_id === clientId && entry.event_id === Number(eventId),
    );

    if (!booking) {
      return false;
    }

    if (booking.contract_id) {
      this.updateLocalContract(booking.contract_id, (entry) => {
        if (entry.offer.type_item !== 'pack_seance') {
          return;
        }

        const remaining = Number(entry.seances_restantes ?? 0) + 1;
        entry.seances_restantes = remaining;
        entry.remaining_sessions = remaining;
        entry.sessions_remaining = remaining;
        if (entry.statut === 'epuise') {
          entry.statut = 'actif';
        }
      });
    }

    this.writeBookings(
      allBookings.filter((entry) => entry.id !== booking.id),
    );
    return true;
  }

  /**
   * Hydrate (modifie) la liste des événements provenant de l'API avec les états de réservation locaux.
   * * @param {any[]} events Liste des événements API.
   * @param {number | null} clientId L'identifiant du client connecté.
   * @returns {any[]} La liste des événements modifiée pour refléter les réservations locales.
   */
  applyLocalBookings(events: any[], clientId: number | null) {
    const safeEvents = Array.isArray(events) ? events : [];

    if (!clientId) {
      return safeEvents;
    }

    const bookings = this.getLocalBookings(clientId);
    if (!bookings.length) {
      return safeEvents;
    }

    return safeEvents.map((event) => {
      const localBooking = bookings.find(
        (booking) => booking.event_id === Number(event?.id),
      );

      if (!localBooking) {
        return event;
      }

      const participants = Number(event?.participants ?? 0) || 0;
      const shouldIncrement = !['confirme', 'realise'].includes(
        event?.booking_status ?? '',
      );

      return {
        ...event,
        booking_id: localBooking.id,
        booking_status: 'confirme',
        isBooked: true,
        local_only: true,
        participants:
          event?.type_event === 'seance_collective' && shouldIncrement
            ? participants + 1
            : participants,
      };
    });
  }

  /**
   * Recherche un contrat local valide pour permettre une réservation.
   * Privilégie un abonnement actif avant de chercher un pack de séances avec du crédit.
   * * @private
   * @param {number} clientId L'identifiant du client.
   * @returns {LocalContract | undefined} Le contrat trouvé ou undefined.
   */
  private resolveConsumableContract(clientId: number) {
    const contracts = this.getLocalContracts(clientId);
    const now = new Date();

    const subscription = contracts.find((contract) => {
      if (contract.statut !== 'actif') {
        return false;
      }

      if (contract.offer.type_item !== 'abonnement') {
        return false;
      }

      return !contract.date_expiration || new Date(contract.date_expiration) > now;
    });

    if (subscription) {
      return subscription;
    }

    return contracts.find(
      (contract) =>
        contract.statut === 'actif' &&
        contract.offer.type_item === 'pack_seance' &&
        Number(contract.seances_restantes ?? 0) > 0,
    );
  }

  /**
   * Récupère tous les contrats locaux d'un client spécifique.
   * * @private
   */
  private getLocalContracts(clientId: number) {
    return this.readContracts().filter(
      (contract) => contract.client_id === clientId,
    );
  }

  /**
   * Récupère toutes les réservations locales d'un client spécifique.
   * * @private
   */
  private getLocalBookings(clientId: number) {
    return this.readBookings().filter((booking) => booking.client_id === clientId);
  }

  /**
   * Modifie un contrat local spécifique en exécutant une fonction de rappel.
   * * @private
   * @param {string} contractId L'ID du contrat à mettre à jour.
   * @param {(contract: LocalContract) => void} updater Fonction appliquant les modifications.
   */
  private updateLocalContract(
    contractId: string,
    updater: (contract: LocalContract) => void,
  ) {
    const contracts = this.readContracts();
    const contract = contracts.find((entry) => entry.id === contractId);

    if (!contract) {
      return;
    }

    updater(contract);
    this.writeContracts(contracts);
  }

  /**
   * Lit la liste complète des contrats depuis le localStorage.
   * * @private
   */
  private readContracts(): LocalContract[] {
    return this.readArray<LocalContract>(this.contractsKey);
  }

  /**
   * Écrit la liste complète des contrats dans le localStorage.
   * * @private
   */
  private writeContracts(contracts: LocalContract[]) {
    localStorage.setItem(this.contractsKey, JSON.stringify(contracts));
  }

  /**
   * Lit la liste complète des réservations depuis le localStorage.
   * * @private
   */
  private readBookings(): LocalBooking[] {
    return this.readArray<LocalBooking>(this.bookingsKey);
  }

  /**
   * Écrit la liste complète des réservations dans le localStorage.
   * * @private
   */
  private writeBookings(bookings: LocalBooking[]) {
    localStorage.setItem(this.bookingsKey, JSON.stringify(bookings));
  }

  /**
   * Fonction utilitaire générique pour lire un tableau JSON depuis le localStorage en toute sécurité.
   * * @private
   * @param {string} key La clé de stockage.
   * @returns {T[]} Le tableau parsé ou un tableau vide.
   */
  private readArray<T>(key: string): T[] {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}