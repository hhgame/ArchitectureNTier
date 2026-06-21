import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of, timeout } from 'rxjs';
import { BookingRequestsService } from '../../../../core/services/RequetesServices/booking-requests.service';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import { LocalClientAccessService } from '../../../../core/services/local-client-access.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Type définissant les catégories de séances filtrables dans le planning.
 */
type PlanningEventType = 'all' | 'seance_individuelle' | 'seance_collective';

/**
 * Interface représentant une séance (événement) dans le planning client.
 */
interface PlanningEvent {
  /** Identifiant unique de la séance */
  id: number;
  /** Titre d'affichage de la séance */
  title: string;
  /** Titre alternatif (fallback) de la séance */
  titre?: string;
  /** Description détaillée de l'événement */
  description?: string | null;
  /** Date de début de l'événement */
  start_date?: string | Date | null;
  /** Heure de début de l'événement (fallback) */
  start_time?: string | Date | null;
  /** Date de fin de l'événement */
  end_date?: string | Date | null;
  /** Heure de fin de l'événement (fallback) */
  end_time?: string | Date | null;
  /** Type d'événement (ex: seance_collective) */
  type_event?: string | null;
  /** Nom de la salle où se déroule l'événement */
  room_name?: string | null;
  /** Lieu de l'événement (fallback) */
  lieu?: string | null;
  /** Identifiant unique du coach animant la séance */
  coach_id?: number | null;
  /** Nom du coach animant la séance */
  coach_name?: string | null;
  /** Nombre maximum de participants autorisés */
  max_participants?: number | null;
  /** Nombre actuel de participants inscrits */
  participants?: number | null;
  /** Statut de la réservation pour l'utilisateur courant (ex: 'confirme') */
  booking_status?: string | null;
  /** Indique si l'événement est réservé par l'utilisateur courant */
  isBooked?: boolean;
  /** Indique si la séance est complète */
  isFull?: boolean;
  /** Indique si la réservation est stockée uniquement en local (optimiste) */
  local_only?: boolean;
}

/**
 * Interface pour la gestion des filtres par date.
 */
interface PlanningDayFilter {
  /** Clé de filtrage (ex: '2026-03-28') */
  key: string;
  /** Libellé complet affiché (ex: 'samedi 28 mars') */
  label: string;
  /** Libellé court affiché (ex: 'sam. 28 mars') */
  shortLabel: string;
  /** Nombre d'événements prévus à cette date */
  count: number;
}

/**
 * Interface pour la gestion des filtres par coach.
 */
interface PlanningCoachFilter {
  /** Identifiant du coach ou 'all' */
  id: string;
  /** Nom du coach affiché dans le menu déroulant */
  label: string;
}

/**
 * Structure de groupement des événements par jour pour l'affichage.
 */
interface PlanningGroup {
  /** Clé unique de la journée (ex: '2026-03-28') */
  key: string;
  /** Libellé affiché pour l'en-tête du groupe (ex: 'samedi 28 mars') */
  label: string;
  /** Liste des événements associés à cette journée */
  events: PlanningEvent[];
}

/**
 * Interface représentant une ligne de disponibilité pour un coach (Matin, Après-midi, Soir).
 */
interface CoachAvailabilityRow {
  /** Période de la journée */
  key: 'morning' | 'afternoon' | 'evening';
  /** Libellé affiché pour la période */
  label: string;
  /** Liste des créneaux (événements) pour cette période */
  slots: PlanningEvent[];
}

/**
 * Interface représentant la carte de disponibilité détaillée d'un coach.
 */
interface CoachAvailabilityCard {
  /** Identifiant du coach */
  coachId: string;
  /** Nom complet du coach */
  coachName: string;
  /** Lieu principal d'intervention du coach */
  location: string;
  /** Résumé du prochain créneau disponible */
  summary: string;
  /** Nombre total de créneaux disponibles */
  totalSlots: number;
  /** Nombre de créneaux correspondants à des séances collectives */
  collectiveCount: number;
  /** Données de disponibilité regroupées par période de la journée */
  rows: CoachAvailabilityRow[];
}

/**
 * Composant de gestion du Planning Client.
 * * @description
 * Permet aux clients de visualiser les séances, de filtrer les résultats par coach, date ou type,
 * et de gérer leurs réservations (inscription et annulation).
 * Il vérifie également les droits de réservation basés sur les contrats actifs (Abonnements/Packs).
 */
@Component({
  selector: 'app-client-planning',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './client-planning.html',
  styleUrl: './client-planning.scss',
})
export class ClientPlanningComponent {
  /** État de chargement des données API */
  loading = true;
  /** Message d'information ou d'erreur destiné à l'utilisateur */
  notice = '';
  /** Indicateur d'erreur technique lors de la récupération des données */
  loadError = false;
  /** Liste brute de tous les événements récupérés du backend */
  events: PlanningEvent[] = [];
  /** Liste des contrats (abonnements/packs) du client */
  contracts: any[] = [];
  /** Identifiant de l'utilisateur extrait du token JWT */
  clientId: number | null = null;
  
  /** Filtre par type de séance sélectionné */
  selectedType: PlanningEventType = 'all';
  /** ID du coach sélectionné pour le filtrage */
  selectedCoachId = 'all';
  /** Clé de date sélectionnée pour le filtrage */
  selectedDayKey = 'all';
  /** Option pour masquer les sessions complètes */
  hideFullSessions = false;
  
  /** Séances futures chronologiques */
  upcomingEvents: PlanningEvent[] = [];
  /** Historique des séances passées réalisées */
  historyEvents: PlanningEvent[] = [];
  /** Liste des réservations actives du client */
  upcomingBookings: PlanningEvent[] = [];
  /** Séances affichées après application des filtres */
  visibleUpcomingEvents: PlanningEvent[] = [];
  /** Séances filtrées groupées par date pour l'affichage */
  groupedUpcomingEvents: PlanningGroup[] = [];
  /** Disponibilites presentes sous forme de cartes par coach */
  coachAvailabilityCards: CoachAvailabilityCard[] = [];
  
  /** Creneau selectionne pour chaque bloc coach */
  selectedSlotIdsByCoach: Record<string, number> = {};
  /** Liste dynamique des filtres de jours disponibles */
  dayFilters: PlanningDayFilter[] = [];
  /** Liste dynamique des coachs disponibles pour le filtrage */
  coachFilters: PlanningCoachFilter[] = [{ id: 'all', label: 'Tous les coachs' }];
  
  /** Statistiques calculées pour les badges du dashboard */
  planningStats = {
    visibleSlots: 0,
    upcomingBookings: 0,
    collectiveSessions: 0,
  };
  
  /** Détermine si l'utilisateur possède un contrat lui permettant de réserver */
  hasActiveBookingRights = false;

  /**
   * Constructeur du composant ClientPlanningComponent.
   * * @param {EventService} eventService Service permettant de récupérer le planning global.
   * @param {BookingRequestsService} bookingService Service pour réserver ou annuler une séance.
   * @param {ContractBillingService} billingService Service pour vérifier les contrats actifs du client.
   * @param {LocalClientAccessService} localClientAccessService Service gérant l'état local (optimiste) des droits de réservation.
   * @param {Router} router Service de navigation Angular.
   * @param {ChangeDetectorRef} cdr Service forçant la détection des changements d'Angular.
   */
  constructor(
    private eventService: EventService,
    private bookingService: BookingRequestsService,
    private billingService: ContractBillingService,
    private localClientAccessService: LocalClientAccessService,
    private router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Initialisation du composant : récupération de l'ID utilisateur et chargement des données.
   */
  ngOnInit() {
    this.clientId = this.getCurrentUserId();
    this.reloadEvents();
  }

  /**
   * Charge simultanément les événements et les contrats via forkJoin.
   * * @description
   * Gère les timeouts et les erreurs réseau liées au backend pour éviter de bloquer l'interface.
   * Applique également la fusion avec l'état local via `localClientAccessService`.
   */
  reloadEvents() {
    this.loading = true;
    this.loadError = false;
    let requestFailed = false;

    const contracts$ = this.clientId
      ? this.billingService
          .getClientContracts(this.clientId)
          .pipe(
            timeout(10000),
            catchError(() => {
              requestFailed = true;
              return of([]);
            }),
          )
      : of([]);

    forkJoin({
      events: this.eventService.getEvents().pipe(
        timeout(10000),
        catchError(() => {
          requestFailed = true;
          return of([]);
        }),
      ),
      contracts: contracts$,
    }).subscribe(({ events, contracts }) => {
      this.contracts = this.localClientAccessService.mergeContracts(
        Array.isArray(contracts) ? contracts : [],
        this.clientId,
      );
      this.events = this.localClientAccessService
        .applyLocalBookings(Array.isArray(events) ? events : [], this.clientId)
        .map((event) => this.normalizeEvent(event));
      this.loading = false;
      this.loadError = requestFailed;

      if (requestFailed) {
        this.notice =
          "Le backend ne répond pas correctement pour le planning. Verifiez que l'API tourne bien sur le port 3000.";
      }

      this.refreshPlanningView();
      this.cdr.markForCheck();
    });
  }

  /**
   * Gère l'action de réservation ou d'annulation d'une séance.
   * * @description
   * Vérifie les droits contractuels avant de soumettre la requête.
   * Gère également les cas de liste d'attente pleine et le repli sur un système local si le serveur est indisponible.
   * * @param {PlanningEvent} event L'événement concerné par l'action.
   */
  toggleBooking(event: PlanningEvent) {
    const alreadyBooked = this.hasManagedBooking(event);
    const usesLocalBooking = this.shouldUseLocalBookingFlow();

    if (!alreadyBooked && this.isSlotUnavailable(event)) {
      this.notice =
        "Ce créneau n'est plus disponible. Les séances complètes ne proposent pas de liste d'attente.";
      this.cdr.markForCheck();
      return;
    }

    if (alreadyBooked && event.local_only && this.clientId) {
      const cancelled = this.localClientAccessService.cancelLocalBooking(
        this.clientId,
        Number(event.id),
      );
      this.notice = cancelled
        ? 'Votre réservation locale a été annulée.'
        : "Impossible d'annuler ce créneau local pour le moment.";
      this.reloadEvents();
      this.cdr.markForCheck();
      return;
    }

    if (!alreadyBooked && !this.hasActiveBookingRights) {
      this.notice =
        "Une offre active est nécessaire pour réserver cette séance. Consultez la boutique.";
      this.router.navigate(['/client/boutique']);
      this.cdr.markForCheck();
      return;
    }

    if (!alreadyBooked && usesLocalBooking && this.clientId) {
      this.reserveLocally(event);
      return;
    }

    const request = alreadyBooked
      ? this.bookingService.cancelBooking(Number(event.id))
      : this.bookingService.bookSession(Number(event.id));

    request.subscribe({
      next: (response) => {
        if (alreadyBooked) {
          this.notice = 'Votre réservation a été annulée.';
          this.reloadEvents();
          this.cdr.markForCheck();
          return;
        }

        if (response?.status === 'WAITLISTED') {
          this.bookingService.cancelBooking(Number(event.id)).subscribe({
            next: () => {
              this.notice =
                "Le créneau vient d'être pris. Aucune liste d'attente n'est proposée.";
              this.reloadEvents();
              this.cdr.markForCheck();
            },
            error: () => {
              this.notice =
                "Le créneau vient d'être pris. Rechargez la page pour voir les disponibilités mises à jour.";
              this.reloadEvents();
              this.cdr.markForCheck();
            },
          });
          return;
        }

        this.notice = 'Réservation confirmée.';
        this.reloadEvents();
        this.cdr.markForCheck();
      },
      error: (error) => {
        if (!alreadyBooked && usesLocalBooking && this.clientId) {
          this.reserveLocally(event);
          return;
        }

        this.notice =
          this.extractErrorMessage(error) ??
          "Impossible de mettre à jour votre réservation pour le moment.";
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Retourne le libellé du bouton d'action selon l'état de réservation actuel.
   * * @param {PlanningEvent} event L'événement à évaluer.
   * @returns {string} Le texte approprié pour le bouton (ex: 'Annuler', 'Complet', 'Réserver').
   */
  getActionLabel(event: PlanningEvent) {
    if (this.hasManagedBooking(event)) {
      return 'Annuler ma reservation';
    }

    if (this.isSlotUnavailable(event)) {
      return 'Complet';
    }

    if (!this.hasActiveBookingRights) {
      return 'Voir les offres';
    }

    return 'Reserver';
  }

  /**
   * Traduit le type de séance technique en libellé lisible pour l'affichage.
   * * @param {PlanningEvent} event L'événement concerné.
   * @returns {string} 'Collectif' ou 'Individuel'.
   */
  getTypeLabel(event: PlanningEvent) {
    return event.type_event === 'seance_collective'
      ? 'Collectif'
      : 'Individuel';
  }

  /**
   * Récupère les initiales du coach pour générer un avatar textuel.
   * * @param {string} coachName Le nom complet du coach.
   * @returns {string} Les deux premières initiales en majuscules.
   */
  getCoachInitials(coachName: string) {
    const parts = String(coachName || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2);
    return parts.map((part) => part[0]).join('').toUpperCase() || 'PF';
  }

  /**
   * Récupère le libellé du jour formaté (ex: 'lun 28') pour l'affichage d'un créneau.
   * * @param {PlanningEvent} event L'événement ciblé.
   * @returns {string} Le jour formaté.
   */
  getAvailabilityDayLabel(event: PlanningEvent) {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'short',
      day: '2-digit',
    })
      .format(this.getEventStart(event))
      .replace('.', '')
      .replace(/\s+/g, ' ');
  }

  /**
   * Récupère l'heure formatée pour l'affichage d'un créneau.
   * * @param {PlanningEvent} event L'événement ciblé.
   * @returns {string} L'heure au format HH:mm.
   */
  getAvailabilityTimeLabel(event: PlanningEvent) {
    return this.formatTime(this.getEventStart(event));
  }

  /**
   * Vérifie si le créneau est actuellement réservé par le client.
   * * @param {PlanningEvent} event L'événement ciblé.
   * @returns {boolean} True si le client y participe.
   */
  isReservedSlot(event: PlanningEvent) {
    return this.hasManagedBooking(event);
  }

  /**
   * Vérifie si le créneau est complet (et que le client n'y est pas inscrit).
   * * @param {PlanningEvent} event L'événement ciblé.
   * @returns {boolean} True si le créneau est plein.
   */
  isUnavailableSlot(event: PlanningEvent) {
    return this.isSlotUnavailable(event) && !this.hasManagedBooking(event);
  }

  /**
   * Sélectionne ou désélectionne un créneau spécifique dans la vue par Coach.
   * * @param {CoachAvailabilityCard} coach La carte du coach concerné.
   * @param {PlanningEvent} event L'événement cliqué.
   */
  selectCoachSlot(coach: CoachAvailabilityCard, event: PlanningEvent) {
    if (this.isUnavailableSlot(event)) {
      return;
    }

    const currentSelection = this.selectedSlotIdsByCoach[coach.coachId];

    if (currentSelection === Number(event.id)) {
      delete this.selectedSlotIdsByCoach[coach.coachId];
    } else {
      this.selectedSlotIdsByCoach[coach.coachId] = Number(event.id);
    }

    this.cdr.markForCheck();
  }

  /**
   * Vérifie si le créneau donné est celui actuellement sélectionné pour un coach.
   * * @param {CoachAvailabilityCard} coach La carte du coach.
   * @param {PlanningEvent} event Le créneau à tester.
   * @returns {boolean} True s'il est sélectionné.
   */
  isSelectedCoachSlot(coach: CoachAvailabilityCard, event: PlanningEvent) {
    return this.selectedSlotIdsByCoach[coach.coachId] === Number(event.id);
  }

  /**
   * Récupère l'objet PlanningEvent correspondant au créneau sélectionné pour un coach spécifique.
   * * @param {CoachAvailabilityCard} coach La carte du coach.
   * @returns {PlanningEvent | null} L'événement sélectionné, ou null.
   */
  getSelectedCoachEvent(coach: CoachAvailabilityCard) {
    const selectedId = this.selectedSlotIdsByCoach[coach.coachId];

    if (!selectedId) {
      return null;
    }

    for (const row of coach.rows) {
      const match = row.slots.find((slot) => Number(slot.id) === selectedId);
      if (match) {
        return match;
      }
    }

    return null;
  }

  /**
   * Récupère un résumé textuel du créneau sélectionné (Jour + Heure).
   * * @param {CoachAvailabilityCard} coach La carte du coach.
   * @returns {string} Le résumé textuel de la sélection.
   */
  getCoachSelectionSummary(coach: CoachAvailabilityCard) {
    const selectedEvent = this.getSelectedCoachEvent(coach);

    if (!selectedEvent) {
      return 'Selectionnez un creneau ci-dessous';
    }

    return `${this.getAvailabilityDayLabel(selectedEvent)} - ${this.getAvailabilityTimeLabel(
      selectedEvent,
    )}`;
  }

  /**
   * Récupère des métadonnées contextuelles pour la vue coach (Type + Places restantes).
   * * @param {CoachAvailabilityCard} coach La carte du coach.
   * @returns {string} Les métadonnées textuelles de la sélection.
   */
  getCoachSelectionMeta(coach: CoachAvailabilityCard) {
    const selectedEvent = this.getSelectedCoachEvent(coach);

    if (!selectedEvent) {
      return 'Le bouton à droite réservera le créneau choisi.';
    }

    return `${this.getTypeLabel(selectedEvent)} · ${this.getAvailabilityLabel(
      selectedEvent,
    )}`;
  }

  /**
   * Récupère le sous-titre détaillé pour l'affichage de la carte coach sélectionnée.
   * * @param {CoachAvailabilityCard} coach La carte du coach.
   * @returns {string} Les détails formatés.
   */
  getCoachSelectionDetails(coach: CoachAvailabilityCard) {
    const selectedEvent = this.getSelectedCoachEvent(coach);

    if (!selectedEvent) {
      return 'Le bouton à droite réservera le créneau choisi.';
    }

    return `${this.getTypeLabel(selectedEvent)} - ${this.getAvailabilityLabel(
      selectedEvent,
    )}`;
  }

  /**
   * Récupère le libellé du bouton d'action principal de la carte coach.
   * * @param {CoachAvailabilityCard} coach La carte du coach.
   * @returns {string} Le libellé ('Réserver', 'Annuler', etc.).
   */
  getCoachActionLabel(coach: CoachAvailabilityCard) {
    const selectedEvent = this.getSelectedCoachEvent(coach);

    if (!selectedEvent) {
      return 'Réserver';
    }

    return this.getActionLabel(selectedEvent);
  }

  /**
   * Détermine si le bouton d'action de la carte coach doit être désactivé.
   * * @param {CoachAvailabilityCard} coach La carte du coach.
   * @returns {boolean} True si le bouton doit être disabled.
   */
  isCoachActionDisabled(coach: CoachAvailabilityCard) {
    const selectedEvent = this.getSelectedCoachEvent(coach);

    if (!selectedEvent) {
      return true;
    }

    return this.isBookingDisabled(selectedEvent);
  }

  /**
   * Soumet la demande de réservation/annulation pour le créneau sélectionné d'un coach.
   * * @param {CoachAvailabilityCard} coach La carte du coach concerné.
   */
  submitCoachSelection(coach: CoachAvailabilityCard) {
    const selectedEvent = this.getSelectedCoachEvent(coach);

    if (!selectedEvent) {
      this.notice = 'Sélectionnez d\'abord un créneau avant de réserver.';
      this.cdr.markForCheck();
      return;
    }

    this.toggleBooking(selectedEvent);
  }

  /**
   * Calcule et retourne le texte de disponibilité (places restantes ou état complet).
   * * @param {PlanningEvent} event L'événement évalué.
   * @returns {string} Une chaîne textuelle décrivant la capacité de la séance.
   */
  getAvailabilityLabel(event: PlanningEvent) {
    // CORRECTION : On s'assure d'avoir au moins 1 place par défaut
    const max = event.max_participants ? Number(event.max_participants) : 1;
    const participants = event.participants ? Number(event.participants) : 0;
    const remaining = Math.max(max - participants, 0);

    if (max <= 1) {
      return this.isSlotUnavailable(event) && !this.hasManagedBooking(event)
        ? 'Créneau déjà réservé'
        : 'Créneau libre';
    }

    if (remaining === 0) {
      return 'Complet';
    }

    return `${remaining} place${remaining > 1 ? 's' : ''} restante${
      remaining > 1 ? 's' : ''
    }`;
  }

  /**
   * Libellé du statut actuel du client sur une séance.
   * * @param {PlanningEvent} event L'événement évalué.
   * @returns {string} Un état lisible (ex: 'Disponible', 'Complet', 'Réservation confirmée').
   */
  getStatusLabel(event: PlanningEvent) {
    if (event.booking_status === 'confirme') {
      return 'Réservation confirmée';
    }

    if (this.isSlotUnavailable(event)) {
      return 'Complet';
    }

    return 'Disponible';
  }

  /**
   * Classe CSS correspondante au statut de l'événement.
   * * @param {PlanningEvent} event L'événement.
   * @returns {string} Nom de classe CSS.
   */
  getStatusClass(event: PlanningEvent) {
    if (event.booking_status === 'confirme') {
      return 'confirmed';
    }

    if (this.isSlotUnavailable(event)) {
      return 'full';
    }

    return 'available';
  }

  /**
   * Classe CSS correspondante au type de séance.
   * * @param {PlanningEvent} event L'événement.
   * @returns {string} Nom de classe CSS.
   */
  getTypeClass(event: PlanningEvent) {
    return event.type_event === 'seance_collective'
      ? 'collective'
      : 'individual';
  }

  /**
   * Formate la plage horaire de la séance.
   * * @param {PlanningEvent} event L'événement.
   * @returns {string} Plage au format "HH:mm - HH:mm".
   */
  formatTimeRange(event: PlanningEvent) {
    const start = this.getEventStart(event);
    const end = this.getEventEnd(event);
    return `${this.formatTime(start)} - ${this.formatTime(end)}`;
  }

  /**
   * Formate la date et l'heure pour les messages de confirmation.
   * * @param {PlanningEvent} event L'événement.
   * @returns {string} Chaîne descriptive complète (ex: "lundi 10 mai à 14:00").
   */
  formatSessionMoment(event: PlanningEvent) {
    return `${this.formatFullDate(this.getEventStart(event))} a ${this.formatTime(
      this.getEventStart(event),
    )}`;
  }

  // --- Méthodes de mise à jour des filtres ---

  /**
   * Met à jour le filtre du type d'événement.
   * * @param {PlanningEventType} type Le nouveau type sélectionné.
   */
  setTypeFilter(type: PlanningEventType) {
    this.selectedType = type;
    this.refreshPlanningView();
    this.cdr.markForCheck();
  }

  /**
   * Met à jour le filtre du jour.
   * * @param {string} dayKey La clé du jour sélectionné (ex: '2026-05-10').
   */
  setDayFilter(dayKey: string) {
    this.selectedDayKey = dayKey;
    this.refreshPlanningView();
    this.cdr.markForCheck();
  }

  /**
   * Met à jour le filtre du coach.
   * * @param {string} coachId L'ID du coach sélectionné ou 'all'.
   */
  setCoachFilter(coachId: string) {
    this.selectedCoachId = coachId;
    this.refreshPlanningView();
    this.cdr.markForCheck();
  }

  /**
   * Bascule l'affichage des sessions complètes.
   * * @param {boolean} value True pour cacher les sessions pleines, False pour les afficher.
   */
  setHideFullSessions(value: boolean) {
    this.hideFullSessions = value;
    this.refreshPlanningView();
    this.cdr.markForCheck();
  }

  /**
   * Réinitialise l'ensemble des filtres de la vue.
   */
  resetFilters() {
    this.selectedType = 'all';
    this.selectedCoachId = 'all';
    this.selectedDayKey = 'all';
    this.hideFullSessions = false;
    this.refreshPlanningView();
    this.cdr.markForCheck();
  }

  /**
   * Extrait les messages d'erreur du backend (gère les formats string et array).
   * * @private
   * @param {any} error Objet d'erreur complet de l'API Http.
   * @returns {string | null} Message d'erreur formaté ou null.
   */
  private extractErrorMessage(error: any) {
    const message = error?.error?.message;

    if (Array.isArray(message)) {
      return message.join(', ');
    }

    return typeof message === 'string' ? message : null;
  }

  /**
   * Désactive le bouton d'action lorsqu'un créneau n'est plus réservable.
   * * @param {PlanningEvent} event L'événement testé.
   * @returns {boolean} True si le bouton doit être désactivé.
   */
  isBookingDisabled(event: PlanningEvent) {
    return !this.hasManagedBooking(event) && this.isSlotUnavailable(event);
  }

  /**
   * Vérifie si l'événement n'a plus de place réservable (complet).
   * * @private
   * @param {PlanningEvent} event L'événement testé.
   * @returns {boolean} True s'il est impossible de s'y inscrire.
   */
  private isSlotUnavailable(event: PlanningEvent) {
    const max = event?.max_participants ? Number(event.max_participants) : 1;
    const current = event?.participants ? Number(event.participants) : 0;
    
    return Boolean(event?.isFull || current >= max);
  }

  /**
   * Vérifie si l'utilisateur a une interaction active avec cet événement (confirmé ou réalisé).
   * * @private
   * @param {PlanningEvent} event L'événement testé.
   * @returns {boolean} True si géré par l'utilisateur.
   */
  private hasManagedBooking(event: PlanningEvent) {
    return ['confirme', 'realise'].includes(
      event?.booking_status ?? '',
    );
  }

  /**
   * Vérifie si le client est réellement inscrit à la séance.
   * * @private
   * @param {PlanningEvent} event L'événement testé.
   * @returns {boolean} True si le statut est confirmé ou réalisé.
   */
  private hasConfirmedBooking(event: PlanningEvent) {
    return ['confirme', 'realise'].includes(event?.booking_status ?? '');
  }

  /**
   * Logique de filtrage globale appliquée à chaque événement (combinaison de tous les filtres actifs).
   * * @private
   * @param {PlanningEvent} event L'événement testé.
   * @returns {boolean} True si l'événement satisfait tous les critères actuels.
   */
  private matchesFilters(event: PlanningEvent) {
    if (!this.matchesBaseFilters(event)) {
      return false;
    }

    if (
      this.hideFullSessions &&
      this.isSlotUnavailable(event) &&
      !this.hasManagedBooking(event)
    ) {
      return false;
    }

    if (
      this.selectedDayKey !== 'all' &&
      this.toDayKey(this.getEventStart(event)) !== this.selectedDayKey
    ) {
      return false;
    }

    return true;
  }

  /**
   * Filtres de base (Type d'événement et ID du Coach).
   * * @private
   * @param {PlanningEvent} event L'événement testé.
   * @returns {boolean} True si l'événement passe ces filtres primaires.
   */
  private matchesBaseFilters(event: PlanningEvent) {
    if (
      this.selectedType !== 'all' &&
      event.type_event !== this.selectedType
    ) {
      return false;
    }

    if (
      this.selectedCoachId !== 'all' &&
      String(event.coach_id ?? '') !== this.selectedCoachId
    ) {
      return false;
    }

    return true;
  }

  /**
   * Recalcule toutes les listes dérivées et statistiques après un changement de données ou de filtres.
   * * @description
   * Recrée les listes d'événements affichés, reconstruit les données groupées par coach ou par jour
   * et recalcule les droits du client à effectuer de nouvelles réservations.
   * * @private
   */
  private refreshPlanningView() {
    this.upcomingEvents = [...this.events]
      .filter((event) => this.getEventStart(event).getTime() >= Date.now())
      .sort(
        (left, right) =>
          this.getEventStart(left).getTime() - this.getEventStart(right).getTime(),
      );

    this.historyEvents = [...this.events]
      .filter((event) => this.getEventStart(event).getTime() < Date.now())
      .filter((event) => this.hasConfirmedBooking(event))
      .sort(
        (left, right) =>
          this.getEventStart(right).getTime() - this.getEventStart(left).getTime(),
      );

    this.coachFilters = this.buildCoachFilters(this.upcomingEvents);

    if (
      this.selectedCoachId !== 'all' &&
      !this.coachFilters.some((coach) => coach.id === this.selectedCoachId)
    ) {
      this.selectedCoachId = 'all';
    }

    this.dayFilters = this.buildDayFilters(this.upcomingEvents);

    if (
      this.selectedDayKey !== 'all' &&
      !this.dayFilters.some((day) => day.key === this.selectedDayKey)
    ) {
      this.selectedDayKey = 'all';
    }

    this.upcomingBookings = this.upcomingEvents.filter((event) =>
      this.hasConfirmedBooking(event),
    );
    this.visibleUpcomingEvents = this.upcomingEvents.filter((event) =>
      this.matchesFilters(event),
    );
    this.groupedUpcomingEvents = this.buildGroupedUpcomingEvents(
      this.visibleUpcomingEvents,
    );
    this.coachAvailabilityCards = this.buildCoachAvailabilityCards(
      this.visibleUpcomingEvents,
    );
    this.syncSelectedCoachSlots();
    this.hasActiveBookingRights = this.computeHasActiveBookingRights();
    this.planningStats = {
      visibleSlots: this.visibleUpcomingEvents.length,
      upcomingBookings: this.upcomingBookings.length,
      collectiveSessions: this.upcomingEvents.filter(
        (event) => event.type_event === 'seance_collective',
      ).length,
    };
  }

  /**
   * Normalise un événement brut de l'API en implémentant l'interface PlanningEvent de façon propre.
   * * @private
   * @param {any} event Objet événement brut.
   * @returns {PlanningEvent} Objet événement structuré.
   */
  private normalizeEvent(event: any): PlanningEvent {
    const directCoach = event?.coach
      ? `${event.coach.prenom ?? ''} ${event.coach.nom ?? ''}`.trim()
      : '';
    const nestedCoach = event?.coach?.user
      ? `${event.coach.user.prenom ?? ''} ${event.coach.user.nom ?? ''}`.trim()
      : '';
    const coachName = this.repairEncoding(
      event?.coach_name || directCoach || nestedCoach || '',
    );

    return {
      ...event,
      title: this.repairEncoding(event?.title ?? event?.titre ?? 'Seance'),
      titre: this.repairEncoding(event?.titre ?? event?.title ?? 'Seance'),
      description: this.repairEncoding(event?.description ?? ''),
      room_name: this.repairEncoding(
        event?.room_name ?? event?.lieu ?? 'A confirmer',
      ),
      lieu: this.repairEncoding(event?.lieu ?? event?.room_name ?? ''),
      coach_name: coachName || 'Coach non renseigne',
    };
  }

  /**
   * Génère la liste des coachs pour le menu de filtrage, basée uniquement sur les séances futures.
   * * @private
   * @param {PlanningEvent[]} events Liste des événements.
   * @returns {PlanningCoachFilter[]} Tableau des filtres.
   */
  private buildCoachFilters(events: PlanningEvent[]): PlanningCoachFilter[] {
    const coaches = new Map<string, string>();

    events.forEach((event) => {
      if (
        this.selectedType !== 'all' &&
        event.type_event !== this.selectedType
      ) {
        return;
      }

      if (!event.coach_id || !event.coach_name) {
        return;
      }

      coaches.set(String(event.coach_id), this.repairEncoding(event.coach_name));
    });

    const items = Array.from(coaches.entries())
      .sort((left, right) => left[1].localeCompare(right[1], 'fr'))
      .map(([id, label]) => ({ id, label }));

    return [{ id: 'all', label: 'Tous les coachs' }, ...items];
  }

  /**
   * Génère la liste des jours pour le menu de filtrage chronologique.
   * * @private
   * @param {PlanningEvent[]} events Liste des événements.
   * @returns {PlanningDayFilter[]} Tableau des filtres.
   */
  private buildDayFilters(events: PlanningEvent[]): PlanningDayFilter[] {
    const counts = new Map<string, number>();

    events.forEach((event) => {
      if (!this.matchesBaseFilters(event)) {
        return;
      }

      const key = this.toDayKey(this.getEventStart(event));
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    const filters = Array.from(counts.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, count]) => {
        const date = new Date(`${key}T00:00:00`);
        return {
          key,
          label: this.formatFullDate(date),
          shortLabel: this.formatShortDate(date),
          count,
        };
      });

    return [
      {
        key: 'all',
        label: 'Toutes les dates',
        shortLabel: 'Tout',
        count: filters.reduce((total, filter) => total + filter.count, 0),
      },
      ...filters,
    ];
  }

  /**
   * Groupe les événements par jour consécutif pour l'affichage de la vue chronologique.
   * * @private
   * @param {PlanningEvent[]} events Liste des événements.
   * @returns {PlanningGroup[]} Groupes d'événements formatés.
   */
  private buildGroupedUpcomingEvents(events: PlanningEvent[]): PlanningGroup[] {
    const groups = new Map<string, PlanningGroup>();

    events.forEach((event) => {
      const date = this.getEventStart(event);
      const key = this.toDayKey(date);

      if (!groups.has(key)) {
        groups.set(key, {
          key,
          label: this.formatFullDate(date),
          events: [],
        });
      }

      groups.get(key)?.events.push(event);
    });

    return Array.from(groups.values());
  }

  /**
   * Transforme la liste des événements en cartes de coach (CoachAvailabilityCard) pour la vue dédiée.
   * * @private
   * @param {PlanningEvent[]} events Liste des événements disponibles.
   * @returns {CoachAvailabilityCard[]} Les cartes formatées pour chaque coach.
   */
  private buildCoachAvailabilityCards(events: PlanningEvent[]): CoachAvailabilityCard[] {
    const groups = new Map<string, PlanningEvent[]>();

    events.forEach((event) => {
      const coachKey = String(
        event.coach_id ?? event.coach_name ?? `coach-${event.id}`,
      );

      if (!groups.has(coachKey)) {
        groups.set(coachKey, []);
      }

      groups.get(coachKey)?.push(event);
    });

    return Array.from(groups.entries())
      .map(([coachId, coachEvents]) => {
        const sortedEvents = [...coachEvents].sort(
          (left, right) =>
            this.getEventStart(left).getTime() - this.getEventStart(right).getTime(),
        );
        const firstEvent = sortedEvents[0];
        const firstReservable =
          sortedEvents.find(
            (event) => !this.isSlotUnavailable(event) || this.hasManagedBooking(event),
          ) ?? firstEvent;
        const collectiveCount = sortedEvents.filter(
          (event) => event.type_event === 'seance_collective',
        ).length;

        return {
          coachId,
          coachName: this.repairEncoding(
            firstEvent?.coach_name ?? 'Coach non renseigné',
          ),
          location: this.repairEncoding(
            firstEvent?.room_name ?? firstEvent?.lieu ?? 'Lieu à confirmer',
          ),
          summary: firstReservable
            ? `Prochain créneau ${this.formatFullDate(this.getEventStart(firstReservable))} a ${this.formatTime(
                this.getEventStart(firstReservable),
              )}`
            : 'Aucun créneau disponible pour le moment',
          totalSlots: sortedEvents.length,
          collectiveCount,
          rows: this.buildCoachAvailabilityRows(sortedEvents),
        };
      })
      .sort((left, right) =>
        left.coachName.localeCompare(right.coachName, 'fr'),
      );
  }

  /**
   * Extrait et catégorise les créneaux d'un coach par période de la journée.
   * * @private
   * @param {PlanningEvent[]} events Créneaux du coach.
   * @returns {CoachAvailabilityRow[]} Les lignes de créneaux (Matin, Après-midi, Soir).
   */
  private buildCoachAvailabilityRows(events: PlanningEvent[]): CoachAvailabilityRow[] {
    const rows: CoachAvailabilityRow[] = [
      { key: 'morning', label: 'Matin', slots: [] },
      { key: 'afternoon', label: 'Apres-midi', slots: [] },
      { key: 'evening', label: 'Soir', slots: [] },
    ];

    return rows.map((row) => ({
      ...row,
      slots: events
        .filter((event) => this.getDayPeriod(event) === row.key)
        .slice(0, 4),
    }));
  }

  /**
   * Synchronise l'état de sélection des créneaux dans les cartes coach.
   * * @description
   * Lors du changement de filtre, si le créneau sélectionné n'est plus visible, on supprime la sélection.
   * * @private
   */
  private syncSelectedCoachSlots() {
    const nextSelection: Record<string, number> = {};

    this.coachAvailabilityCards.forEach((coach) => {
      const selectedId = this.selectedSlotIdsByCoach[coach.coachId];

      if (!selectedId) {
        return;
      }

      const stillVisible = coach.rows.some((row) =>
        row.slots.some((slot) => Number(slot.id) === Number(selectedId)),
      );

      if (stillVisible) {
        nextSelection[coach.coachId] = Number(selectedId);
      }
    });

    this.selectedSlotIdsByCoach = nextSelection;
  }

  /**
   * Détermine la période de la journée pour l'affichage (Matin, Après-midi, Soir).
   * * @private
   * @param {PlanningEvent} event L'événement évalué.
   * @returns {'morning' | 'afternoon' | 'evening'} La clé de la période.
   */
  private getDayPeriod(event: PlanningEvent): 'morning' | 'afternoon' | 'evening' {
    const hour = this.getEventStart(event).getHours();

    if (hour < 12) {
      return 'morning';
    }

    if (hour < 18) {
      return 'afternoon';
    }

    return 'evening';
  }

  /**
   * Logique de vérification des droits contractuels (Abonnement valide ou pack non épuisé).
   * * @private
   * @returns {boolean} True si le client peut effectuer une réservation.
   */
  private computeHasActiveBookingRights() {
    const now = new Date();

    const activeSubscription = this.contracts.find((contract) => {
      const expiresAt = contract?.date_expiration
        ? new Date(contract.date_expiration)
        : null;
      return (
        contract?.statut === 'actif' &&
        contract?.offer?.type_item === 'abonnement' &&
        (!expiresAt || expiresAt > now)
      );
    });

    if (activeSubscription) {
      return true;
    }

    return this.contracts.some(
      (contract) =>
        contract?.statut === 'actif' &&
        contract?.offer?.type_item === 'pack_seance' &&
        Number(contract?.seances_restantes ?? 0) > 0,
    );
  }

  /**
   * Enregistre localement une réservation (mode optimiste/déconnecté).
   * * @private
   * @param {PlanningEvent} event L'événement à réserver localement.
   */
  private reserveLocally(event: PlanningEvent) {
    if (!this.clientId) {
      return;
    }

    const result = this.localClientAccessService.addLocalBooking(
      this.clientId,
      event,
    );
    this.notice = result.success
      ? 'Réservation confirmée. Votre crédit client a été mis à jour localement.'
      : result.message;
    this.reloadEvents();
    this.cdr.markForCheck();
  }

  /**
   * Vérifie si le flux de réservation local (offline/optimiste) doit être utilisé.
   * * @private
   * @returns {boolean} True si l'application doit basculer en mode réservation locale.
   */
  private shouldUseLocalBookingFlow() {
    return !this.hasServerBookingRights() && this.hasLocalCheckoutCredits();
  }

  /**
   * Vérifie si le client a des crédits issus du panier local (achats non synchronisés).
   * * @private
   * @returns {boolean} True s'il reste des crédits localement.
   */
  private hasLocalCheckoutCredits() {
    const now = new Date();

    return this.contracts.some((contract) => {
      if (contract?.source !== 'local_checkout' || contract?.statut !== 'actif') {
        return false;
      }

      if (contract?.offer?.type_item === 'abonnement') {
        const expiresAt = contract?.date_expiration
          ? new Date(contract.date_expiration)
          : null;
        return !expiresAt || expiresAt > now;
      }

      return Number(contract?.seances_restantes ?? 0) > 0;
    });
  }

  /**
   * Vérifie si le client a des crédits validés par le serveur central (API backend).
   * * @private
   * @returns {boolean} True s'il y a des droits actifs enregistrés sur serveur.
   */
  private hasServerBookingRights() {
    const now = new Date();

    return this.contracts.some((contract) => {
      if (contract?.source === 'local_checkout' || contract?.statut !== 'actif') {
        return false;
      }

      if (contract?.offer?.type_item === 'abonnement') {
        const expiresAt = contract?.date_expiration
          ? new Date(contract.date_expiration)
          : null;
        return !expiresAt || expiresAt > now;
      }

      if (contract?.offer?.type_item === 'pack_seance') {
        return Number(contract?.seances_restantes ?? 0) > 0;
      }

      return false;
    });
  }

  // --- Helpers utilitaires pour les dates et l'utilisateur ---

  /**
   * Extrait la date de début d'un événement en garantissant un objet Date.
   * * @private
   * @param {PlanningEvent} event L'événement évalué.
   * @returns {Date} Objet Date de début.
   */
  private getEventStart(event: PlanningEvent) {
    return new Date(event?.start_date ?? event?.start_time ?? 0);
  }

  /**
   * Extrait la date de fin d'un événement en garantissant un objet Date.
   * * @private
   * @param {PlanningEvent} event L'événement évalué.
   * @returns {Date} Objet Date de fin.
   */
  private getEventEnd(event: PlanningEvent) {
    return new Date(event?.end_date ?? event?.end_time ?? event?.start_time ?? 0);
  }

  /**
   * Transforme un objet Date en clé de groupement chronologique 'YYYY-MM-DD'.
   * * @private
   * @param {Date} date L'objet date.
   * @returns {string} La clé chaîne de caractères.
   */
  private toDayKey(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Formate une date en chaîne longue complète (ex: samedi 28 mars).
   * * @private
   * @param {Date} date L'objet date.
   * @returns {string} Date formatée long en français.
   */
  private formatFullDate(date: Date) {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
  }

  /**
   * Formate une date en chaîne courte (ex: sam. 28 mars).
   * * @private
   * @param {Date} date L'objet date.
   * @returns {string} Date formatée court en français.
   */
  private formatShortDate(date: Date) {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date);
  }

  /**
   * Formate l'heure d'une date (ex: 14:30).
   * * @private
   * @param {Date} date L'objet date.
   * @returns {string} Heure formatée en français.
   */
  private formatTime(date: Date) {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  /**
   * Extrait l'identifiant du client courant à partir du jeton d'authentification (JWT).
   * * @private
   * @returns {number | null} L'identifiant (numéro) ou null.
   */
  private getCurrentUserId() {
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Number(payload.userId ?? payload.user_id ?? payload.sub ?? payload.id);
    } catch {
      return null;
    }
  }

  /**
   * Tente de réparer les problèmes de double encodage UTF-8/URI fréquents avec les API backends.
   * * @private
   * @param {unknown} value Chaîne potentiellement mal encodée.
   * @returns {string} Chaîne correctement décodée.
   */
  private repairEncoding(value: unknown) {
    const raw = String(value ?? '').trim();
    if (!raw) {
      return '';
    }

    try {
      const bytes = Uint8Array.from(
        Array.from(raw).map((char) => char.charCodeAt(0) & 0xff),
      );
      const decoded = new TextDecoder('utf-8').decode(bytes);
      if (!decoded.includes('\uFFFD') && decoded !== raw) {
        return decoded;
      }
    } catch {
      // Fallback handled below.
    }

    try {
      const decoded = decodeURIComponent(escape(raw));
      if (!decoded.includes('\uFFFD') && decoded !== raw) {
        return decoded;
      }
    } catch {
      // Keep raw below.
    }

    return raw;
  }
}