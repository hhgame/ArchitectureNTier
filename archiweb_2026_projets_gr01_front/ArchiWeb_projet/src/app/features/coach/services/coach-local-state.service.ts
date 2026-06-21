import { Injectable } from '@angular/core';

/**
 * Interface définissant l'état d'archivage local d'un client par le coach.
 */
export interface ArchivedClientState {
  /** Identifiant unique du client archivé */
  clientId: number;
  /** Date et heure de l'archivage au format ISO */
  archivedAt: string;
}

/**
 * Interface représentant le suivi global d'une séance (événement) par le coach.
 */
export interface CoachEventFollowUp {
  /** Identifiant unique de l'événement (séance) */
  eventId: number;
  /** Notes générales sur le déroulement de la séance */
  attendanceNotes: string;
  /** Retours ou axes d'amélioration globaux */
  feedback: string;
  /** Statut global de la séance */
  attendanceStatus: 'planifie' | 'realise' | 'absent';
}

/**
 * Interface représentant le suivi individuel d'un client pour une réservation spécifique.
 */
export interface CoachBookingFollowUp {
  /** Identifiant unique de la réservation */
  bookingId: number;
  /** Identifiant de l'événement lié */
  eventId: number;
  /** Identifiant du client concerné */
  clientId: number;
  /** Statut de présence du client à cette séance */
  attendanceStatus: 'confirme' | 'liste_attente' | 'realise' | 'absent' | 'annule';
  /** Note spécifique laissée par le coach pour ce client */
  coachNote: string;
  /** Feedback individuel destiné au client */
  feedback: string;
  /** Date de la dernière mise à jour au format ISO */
  updatedAt: string;
}

/**
 * Interface définissant une notification ou un rappel dans l'agenda du coach.
 */
export interface CoachAgendaNotice {
  /** Identifiant unique de la notification */
  id: string;
  /** Identifiant de l'événement concerné (optionnel/0 si général) */
  eventId: number;
  /** Type de notification */
  type: 'annulation' | 'report' | 'info';
  /** Titre de la notification */
  title: string;
  /** Contenu détaillé du message */
  message: string;
  /** Liste des destinataires ou tags associés */
  recipients: string[];
  /** Date de création de la notification au format ISO */
  createdAt: string;
}

/**
 * Interface définissant un partenariat local entre le coach et un autre prestataire/coach.
 */
export interface CoachPartnership {
  /** Identifiant unique du partenariat */
  id: string;
  /** Identifiant du coach partenaire */
  coachId: number;
  /** Nom affiché du coach partenaire */
  coachName: string;
  /** Modèle économique du partenariat */
  type: 'sous_traitance' | 'partage_revenus' | 'agenda_partage';
  /** Pourcentage de partage des revenus (0 à 100) */
  revenueShare: number;
  /** Indique si les agendas sont mutualisés */
  sharedAgenda: boolean;
  /** Notes internes sur ce partenariat */
  notes: string;
  /** Date de création de l'entrée au format ISO */
  createdAt: string;
}

/**
 * Service gérant le stockage local (optimiste / hors-ligne) des données spécifiques au Coach.
 * * @description
 * Ce service utilise `localStorage` pour sauvegarder les actions du coach (archivage, 
 * suivi des présences, partenariats) sans dépendre immédiatement d'un appel réseau.
 */
@Injectable({ providedIn: 'root' })
export class CoachLocalStateService {
  /** Clé de stockage pour les clients archivés */
  private readonly archivedKey = 'coach_archived_clients';
  /** Clé de stockage pour les suivis de séances (events) */
  private readonly followUpKey = 'coach_event_followups';
  /** Clé de stockage pour les suivis individuels (bookings) */
  private readonly bookingFollowUpKey = 'coach_booking_followups';
  /** Clé de stockage pour les notifications d'agenda */
  private readonly agendaNoticeKey = 'coach_agenda_notices';
  /** Clé de stockage pour les partenariats coachs */
  private readonly partnershipKey = 'coach_partnerships';

  /**
   * Récupère la liste des identifiants des clients masqués/archivés par le coach.
   * * @returns {number[]} Un tableau contenant les IDs des clients archivés.
   */
  getArchivedClientIds(): number[] {
    return this.read<ArchivedClientState[]>(this.archivedKey, []).map((entry) => entry.clientId);
  }

  /**
   * Bascule l'état d'archivage d'un client (l'archive s'il ne l'est pas, le désarchive sinon).
   * * @param {number} clientId L'identifiant du client à basculer.
   */
  toggleClientArchive(clientId: number): void {
    const current = this.read<ArchivedClientState[]>(this.archivedKey, []);
    const exists = current.some((entry) => entry.clientId === clientId);

    const next = exists
      ? current.filter((entry) => entry.clientId !== clientId)
      : [...current, { clientId, archivedAt: new Date().toISOString() }];

    this.write(this.archivedKey, next);
  }

  /**
   * Récupère les données de suivi d'une séance spécifique. 
   * Si aucun suivi n'existe, retourne un objet par défaut.
   * * @param {number} eventId L'identifiant de la séance.
   * @returns {CoachEventFollowUp} Les données de suivi de l'événement.
   */
  getEventFollowUp(eventId: number): CoachEventFollowUp {
    return (
      this.read<CoachEventFollowUp[]>(this.followUpKey, []).find((entry) => entry.eventId === eventId) ?? {
        eventId,
        attendanceNotes: '',
        feedback: '',
        attendanceStatus: 'planifie',
      }
    );
  }

  /**
   * Sauvegarde ou met à jour le suivi global d'une séance.
   * * @param {CoachEventFollowUp} followUp L'objet de suivi à sauvegarder.
   */
  saveEventFollowUp(followUp: CoachEventFollowUp): void {
    const entries = this.read<CoachEventFollowUp[]>(this.followUpKey, []);
    const remaining = entries.filter((entry) => entry.eventId !== followUp.eventId);
    this.write(this.followUpKey, [...remaining, followUp]);
  }

  /**
   * Récupère le suivi individuel d'un client pour une réservation donnée.
   * * @param {number} bookingId L'identifiant de la réservation.
   * @returns {CoachBookingFollowUp | null} Les données de suivi ou null si non trouvées.
   */
  getBookingFollowUp(bookingId: number): CoachBookingFollowUp | null {
    return this.read<CoachBookingFollowUp[]>(this.bookingFollowUpKey, []).find((entry) => entry.bookingId === bookingId) ?? null;
  }

  /**
   * Sauvegarde le suivi de la présence et les notes d'un client spécifique pour une séance.
   * * @param {Omit<CoachBookingFollowUp, 'updatedAt'>} followUp Les données de la réservation (sans la date de mise à jour).
   */
  saveBookingFollowUp(followUp: Omit<CoachBookingFollowUp, 'updatedAt'>): void {
    const entries = this.read<CoachBookingFollowUp[]>(this.bookingFollowUpKey, []);
    const payload: CoachBookingFollowUp = {
      ...followUp,
      updatedAt: new Date().toISOString(),
    };
    const remaining = entries.filter((entry) => entry.bookingId !== followUp.bookingId);
    this.write(this.bookingFollowUpKey, [...remaining, payload]);
  }

  /**
   * Récupère la liste des notifications de l'agenda, triées de la plus récente à la plus ancienne.
   * * @returns {CoachAgendaNotice[]} La liste des notifications.
   */
  getAgendaNotices(): CoachAgendaNotice[] {
    return this.read<CoachAgendaNotice[]>(this.agendaNoticeKey, []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  /**
   * Ajoute une nouvelle notification à l'agenda local (limité aux 30 dernières).
   * * @param {Omit<CoachAgendaNotice, 'id' | 'createdAt'> & { id?: string }} notice L'objet de notification à créer.
   */
  saveAgendaNotice(notice: Omit<CoachAgendaNotice, 'id' | 'createdAt'> & { id?: string }): void {
    const entries = this.read<CoachAgendaNotice[]>(this.agendaNoticeKey, []);
    const payload: CoachAgendaNotice = {
      ...notice,
      id: notice.id ?? `notice-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const remaining = entries.filter((entry) => entry.id !== payload.id);
    this.write(this.agendaNoticeKey, [payload, ...remaining].slice(0, 30));
  }

  /**
   * Récupère la liste des partenariats créés par le coach en local.
   * * @returns {CoachPartnership[]} La liste des partenariats.
   */
  getPartnerships(): CoachPartnership[] {
    return this.read<CoachPartnership[]>(this.partnershipKey, []);
  }

  /**
   * Sauvegarde ou met à jour un partenariat local.
   * * @param {Omit<CoachPartnership, 'id' | 'createdAt'> & { id?: string }} partnership Les données du partenariat.
   */
  savePartnership(partnership: Omit<CoachPartnership, 'id' | 'createdAt'> & { id?: string }): void {
    const entries = this.read<CoachPartnership[]>(this.partnershipKey, []);
    const id = partnership.id ?? `partner-${Date.now()}`;
    const payload: CoachPartnership = {
      ...partnership,
      id,
      createdAt: new Date().toISOString(),
    };
    const remaining = entries.filter((entry) => entry.id !== id);
    this.write(this.partnershipKey, [...remaining, payload]);
  }

  /**
   * Supprime un partenariat de la mémoire locale en utilisant son identifiant.
   * * @param {string} id L'identifiant du partenariat à supprimer.
   */
  deletePartnership(id: string): void {
    const entries = this.read<CoachPartnership[]>(this.partnershipKey, []);
    this.write(
      this.partnershipKey,
      entries.filter((entry) => entry.id !== id),
    );
  }

  /**
   * Méthode générique privée pour lire et parser des données depuis le localStorage.
   * * @private
   * @param {string} key La clé de stockage.
   * @param {T} fallback La valeur par défaut à retourner en cas d'absence ou d'erreur.
   * @returns {T} Les données parsées ou la valeur de fallback.
   */
  private read<T>(key: string, fallback: T): T {
    if (typeof localStorage === 'undefined') {
      return fallback;
    }

    const raw = localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  /**
   * Méthode générique privée pour écrire des données sérialisées dans le localStorage.
   * * @private
   * @param {string} key La clé de stockage.
   * @param {unknown} value Les données à sérialiser.
   */
  private write(key: string, value: unknown): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(key, JSON.stringify(value));
  }
}