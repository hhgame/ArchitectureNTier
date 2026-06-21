import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { catchError, of, timeout } from 'rxjs';
import { BookingRequestsService } from '../../../../core/services/RequetesServices/booking-requests.service';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import { LocalClientAccessService } from '../../../../core/services/local-client-access.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Interface représentant une séance à laquelle le client est inscrit.
 */
interface ClientBookedEvent {
  /** Identifiant unique de la séance */
  id: number;
  /** Titre principal de la séance */
  title: string;
  /** Titre alternatif de la séance */
  titre?: string;
  /** Description de l'événement */
  description?: string | null;
  /** Date de début de l'événement */
  start_date?: string | Date | null;
  /** Heure de début (fallback) */
  start_time?: string | Date | null;
  /** Date de fin de l'événement */
  end_date?: string | Date | null;
  /** Heure de fin (fallback) */
  end_time?: string | Date | null;
  /** Type d'événement (ex: 'seance_collective' ou 'seance_individuelle') */
  type_event?: string | null;
  /** Nom de la salle */
  room_name?: string | null;
  /** Lieu de la séance (fallback) */
  lieu?: string | null;
  /** Nom complet du coach animant la séance */
  coach_name?: string | null;
  /** Nombre actuel de participants inscrits */
  participants?: number | null;
  /** Capacité maximale de la séance */
  max_participants?: number | null;
  /** Statut de réservation du client (ex: 'confirme', 'realise') */
  booking_status?: string | null;
  /** Indique si la réservation est stockée uniquement en local (non synchronisée) */
  local_only?: boolean;
}

/**
 * Composant listant les entraînements (séances) du client.
 * * @description
 * Ce composant affiche l'historique complet ainsi que les séances à venir pour lesquelles 
 * le client est inscrit. Il permet également d'annuler une inscription à une séance future.
 */
@Component({
  selector: 'app-client-training',
  standalone: true,
  imports: [CommonModule, SafeCharsPipe],
  templateUrl: './client-training.html',
  styleUrl: './client-training.scss',
})
export class ClientTrainingComponent {
  /** Indicateur d'état de chargement des données */
  loading = true;
  /** Message de notification ou d'erreur pour l'utilisateur */
  notice = '';
  /** Liste complète des séances auxquelles le client est inscrit */
  bookedSessions: ClientBookedEvent[] = [];
  /** Liste des séances futures (à venir) */
  upcomingSessions: ClientBookedEvent[] = [];
  /** Liste des séances passées (historique) */
  historySessions: ClientBookedEvent[] = [];

  /** Statistiques globales des réservations du client */
  planningStats = {
    upcoming: 0,
    confirmed: 0,
    collective: 0,
  };

  /**
   * Constructeur du composant ClientTrainingComponent.
   * * @param {EventService} eventService Service pour récupérer les événements (séances).
   * @param {BookingRequestsService} bookingService Service pour gérer les annulations de réservation.
   * @param {LocalClientAccessService} localClientAccessService Service gérant l'état local (réservations optimistes).
   * @param {ChangeDetectorRef} cdr Service pour forcer la détection des changements d'Angular.
   */
  constructor(
    private readonly eventService: EventService,
    private readonly bookingService: BookingRequestsService,
    private readonly localClientAccessService: LocalClientAccessService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation du composant.
   * Déclenche le chargement des entraînements.
   */
  ngOnInit() {
    this.reloadContent();
  }

  /**
   * Charge la liste complète des événements, les filtre pour ne garder que ceux du client,
   * et met à jour les vues (à venir et historique).
   */
  reloadContent() {
    this.loading = true;
    let requestFailed = false;
    const clientId = this.getCurrentUserId();

    this.eventService
      .getEvents()
      .pipe(
        timeout(10000),
        catchError(() => {
          requestFailed = true;
          return of([]);
        }),
      )
      .subscribe((events) => {
        const hydratedEvents = this.localClientAccessService.applyLocalBookings(
          Array.isArray(events) ? events : [],
          clientId,
        );

        this.bookedSessions = Array.isArray(hydratedEvents)
          ? hydratedEvents
              .map((event) => this.normalizeEvent(event))
              .filter((event) => this.hasTrackedBooking(event))
              .sort(
                (left, right) =>
                  this.getEventStart(left).getTime() -
                  this.getEventStart(right).getTime(),
              )
          : [];

        this.refreshPlanningView();
        this.loading = false;

        if (requestFailed) {
          this.notice =
            "Le backend ne répond pas correctement pour le planning. Vérifiez que l'API tourne bien sur le port 3000.";
        } else if (!this.bookedSessions.length) {
          this.notice = "Vous n'êtes inscrit à aucune séance pour le moment.";
        } else {
          this.notice = '';
        }

        this.cdr.markForCheck();
      });
  }

  /**
   * Annule l'inscription du client à une séance spécifique.
   * * @param {ClientBookedEvent} event L'événement à annuler.
   */
  cancelBooking(event: ClientBookedEvent) {
    if (!this.canCancel(event)) {
      return;
    }

    const clientId = this.getCurrentUserId();
    if (event.local_only && clientId) {
      const cancelled = this.localClientAccessService.cancelLocalBooking(
        clientId,
        Number(event.id),
      );

      this.notice = cancelled
        ? 'Votre inscription locale a bien été annulée.'
        : "Impossible d'annuler cette inscription locale pour le moment.";
      this.cdr.markForCheck();
      this.reloadContent();
      return;
    }

    this.bookingService.cancelBooking(Number(event.id)).subscribe({
      next: () => {
        this.notice = 'Votre inscription a bien été annulée.';
        this.cdr.markForCheck();
        this.reloadContent();
      },
      error: (error) => {
        this.notice =
          this.extractErrorMessage(error) ??
          "Impossible de mettre à jour votre inscription pour le moment.";
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Vérifie si une séance peut être annulée (doit être future et confirmée).
   * * @param {ClientBookedEvent} event L'événement à évaluer.
   * @returns {boolean} True si l'annulation est autorisée.
   */
  canCancel(event: ClientBookedEvent) {
    return this.isUpcomingEvent(event) && event?.booking_status === 'confirme';
  }

  /**
   * Retourne un libellé lisible pour le statut de la réservation.
   * * @param {ClientBookedEvent} event L'événement évalué.
   * @returns {string} Le texte du statut.
   */
  getStatusLabel(event: ClientBookedEvent) {
    if (event?.booking_status === 'confirme') return 'Inscription confirmée';
    if (event?.booking_status === 'realise') return 'Séance réalisée';
    return 'Réservation enregistrée';
  }

  /**
   * Retourne la classe CSS correspondante au statut de la réservation.
   * * @param {ClientBookedEvent} event L'événement évalué.
   * @returns {string} La classe CSS.
   */
  getStatusClass(event: ClientBookedEvent) {
    if (event?.booking_status === 'confirme') return 'is-confirmed';
    if (event?.booking_status === 'realise') return 'is-done';
    return 'is-open';
  }

  /**
   * Retourne un libellé lisible pour le type de séance.
   * * @param {ClientBookedEvent} event L'événement évalué.
   * @returns {string} 'Collectif' ou 'Individuel'.
   */
  getTypeLabel(event: ClientBookedEvent) {
    return event?.type_event === 'seance_collective' ? 'Collectif' : 'Individuel';
  }

  /**
   * Formate la date et l'heure complète pour l'affichage du moment de la séance.
   * * @param {ClientBookedEvent} event L'événement ciblé.
   * @returns {string} Chaîne formatée (ex: "lundi 12 mai 2026 à 14:00").
   */
  formatSessionMoment(event: ClientBookedEvent) {
    const start = this.getEventStart(event);
    return `${this.formatFullDate(start)} a ${this.formatTime(start)}`;
  }

  /**
   * Formate l'intervalle horaire de la séance.
   * * @param {ClientBookedEvent} event L'événement ciblé.
   * @returns {string} Chaîne formatée (ex: "14:00 - 15:00").
   */
  formatTimeRange(event: ClientBookedEvent) {
    const start = this.getEventStart(event);
    const end = this.getEventEnd(event);
    return `${this.formatTime(start)} - ${this.formatTime(end)}`;
  }

  /**
   * Sépare la liste principale des séances en "à venir" et "historique",
   * puis recalcule les statistiques du tableau de bord.
   * * @private
   */
  private refreshPlanningView() {
    this.upcomingSessions = this.bookedSessions
      .filter((event) => this.isUpcomingEvent(event))
      .sort((a, b) => this.getEventStart(a).getTime() - this.getEventStart(b).getTime());

    this.historySessions = this.bookedSessions
      .filter((event) => !this.isUpcomingEvent(event))
      .sort((a, b) => this.getEventStart(b).getTime() - this.getEventStart(a).getTime());

    this.planningStats = {
      upcoming: this.upcomingSessions.length,
      confirmed: this.upcomingSessions.filter((e) => e.booking_status === 'confirme').length,
      collective: this.upcomingSessions.filter((e) => e.type_event === 'seance_collective').length,
    };
  }

  /**
   * Normalise un objet événement issu de l'API pour qu'il respecte l'interface `ClientBookedEvent`.
   * Applique également les réparations d'encodage sur les champs textes.
   * * @private
   * @param {any} event Données brutes de l'événement.
   * @returns {ClientBookedEvent} L'événement normalisé.
   */
  private normalizeEvent(event: any): ClientBookedEvent {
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
      start_date: event?.start_date ?? event?.start_time ?? event?.start,
      end_date: event?.end_date ?? event?.end_time ?? event?.end,
      room_name: this.repairEncoding(
        event?.room_name ?? event?.lieu ?? 'Lieu non renseigné',
      ),
      lieu: this.repairEncoding(event?.lieu ?? event?.room_name ?? ''),
      coach_name: coachName || 'Coach non renseigné',
    };
  }

  /**
   * Extrait de façon sécurisée le message d'erreur d'un retour API.
   * * @private
   * @param {any} error Objet d'erreur Http.
   * @returns {string | null} Le message d'erreur ou null.
   */
  private extractErrorMessage(error: any) {
    const message = error?.error?.message;
    return Array.isArray(message)
      ? message.join(', ')
      : typeof message === 'string'
        ? message
        : null;
  }

  /**
   * Vérifie si le statut de la réservation indique une présence effective du client.
   * * @private
   * @param {ClientBookedEvent} event L'événement à évaluer.
   * @returns {boolean} True si le statut est confirmé ou réalisé.
   */
  private hasTrackedBooking(event: ClientBookedEvent) {
    return ['confirme', 'realise'].includes(event?.booking_status ?? '');
  }

  /**
   * Vérifie si la séance est dans le futur par rapport à l'instant actuel.
   * * @private
   * @param {ClientBookedEvent} event L'événement à évaluer.
   * @returns {boolean} True si la séance n'est pas encore passée.
   */
  private isUpcomingEvent(event: ClientBookedEvent) {
    return this.getEventStart(event).getTime() >= Date.now();
  }

  /**
   * Répare les chaînes de caractères potentiellement altérées par un double encodage (UTF-8 / URI).
   * * @private
   * @param {unknown} value Chaîne à réparer.
   * @returns {string} Chaîne corrigée.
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
    } catch {}

    try {
      const decoded = decodeURIComponent(escape(raw));
      if (!decoded.includes('\uFFFD') && decoded !== raw) {
        return decoded;
      }
    } catch {}

    return raw;
  }

  /**
   * Décode le jeton JWT local pour récupérer l'ID de l'utilisateur connecté.
   * * @private
   * @returns {number | null} Le numéro ID ou null si absent/invalide.
   */
  private getCurrentUserId() {
    const token =
      localStorage.getItem('access_token') || localStorage.getItem('token');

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
   * Récupère la date de début de la séance sous forme d'objet Date sécurisé.
   * * @private
   * @param {ClientBookedEvent} event L'événement cible.
   * @returns {Date} Objet Date de début.
   */
  private getEventStart(event: ClientBookedEvent) {
    return new Date(event?.start_date ?? event?.start_time ?? 0);
  }

  /**
   * Récupère la date de fin de la séance sous forme d'objet Date sécurisé.
   * * @private
   * @param {ClientBookedEvent} event L'événement cible.
   * @returns {Date} Objet Date de fin.
   */
  private getEventEnd(event: ClientBookedEvent) {
    return new Date(event?.end_date ?? event?.end_time ?? event?.start_time ?? 0);
  }

  /**
   * Formate une date en chaîne longue avec le jour de la semaine (fr-FR).
   * * @private
   * @param {Date} date L'objet Date.
   * @returns {string} Chaîne formatée.
   */
  private formatFullDate(date: Date) {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  /**
   * Formate l'heure d'une date (HH:mm) en fr-FR.
   * * @private
   * @param {Date} date L'objet Date.
   * @returns {string} Chaîne d'heure formatée.
   */
  private formatTime(date: Date) {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
}