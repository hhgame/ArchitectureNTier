import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BookingRequestsService } from '../../../../core/services/RequetesServices/booking-requests.service';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import { TrackingStatsService } from '../../../../core/services/RequetesServices/tracking-stats.service';
import { LocalClientAccessService } from '../../../../core/services/local-client-access.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Interface définissant la structure d'une notification sur le tableau de bord.
 */
interface DashboardNotification {
  /** Identifiant unique de la notification */
  id: string;
  /** Titre d'en-tête de la notification */
  title: string;
  /** Corps du message informatif */
  message: string;
  /** Ton visuel (couleur/icône) de la notification */
  tone: 'info' | 'success' | 'warning';
}

/**
 * Composant de la page d'accueil (Dashboard Client).
 * * @description
 * Ce composant sert de point d'entrée principal pour les clients connectés.
 * Il agrège et affiche un résumé complet de l'activité du client :
 * - Informations de profil et objectifs sportifs.
 * - Suivi des contrats (abonnements et packs de séances restants).
 * - Prochaine séance réservée (avec possibilité de l'annuler).
 * - Graphique des statistiques d'entraînement (hebdomadaire).
 * - Notifications intelligentes selon l'état du compte.
 */
@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [CommonModule, RouterModule, SafeCharsPipe],
  templateUrl: './accueil.html',
  styleUrl: './accueil.scss',
})
export class Accueil implements AfterViewInit, OnDestroy {
  /**
   * Liste des éléments HTML ciblés pour les animations d'apparition au défilement (scroll reveal).
   */
  @ViewChildren('revealSection', { read: ElementRef })
  revealSections!: QueryList<ElementRef<HTMLElement>>;

  /** Indicateur d'état de chargement des données initiales. */
  loading = true;
  /** Message d'information ou d'erreur à afficher à l'utilisateur. */
  message = '';
  /** Données du profil client récupérées depuis l'API. */
  client: any = null;
  /** Liste des contrats (fusionnés avec les états locaux si existants). */
  contracts: any[] = [];
  /** Données de la prochaine séance confirmée ou en liste d'attente. */
  nextSession: any = null;
  /** Données numériques pour le graphique de suivi de la semaine. */
  weeklySeries: number[] = [0, 0, 0, 0, 0, 0, 0];
  /** Libellés (jours) pour l'axe X du graphique hebdomadaire. */
  weeklyLabels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  
  /** Stocke la copie brute des contrats renvoyés par l'API (avant fusion locale). */
  private apiContracts: any[] = [];
  /** Stocke la copie brute des événements (séances) récupérés depuis l'API. */
  private availableEvents: any[] = [];

  /** Observateur d'intersection pour déclencher les animations d'apparition. */
  private revealObserver?: IntersectionObserver;
  /** Abonnement aux changements de la liste d'éléments à animer. */
  private revealChangesSub?: Subscription;

  /**
   * Initialise le composant Accueil et injecte les dépendances requises.
   * * @param clientService Service de gestion des profils clients.
   * @param contractBillingService Service de gestion de la facturation et des contrats.
   * @param eventService Service de gestion des événements (planning global).
   * @param bookingService Service de gestion des réservations de séances.
   * @param trackingStatsService Service de suivi des indicateurs sportifs.
   * @param localClientAccessService Service gérant l'état local (optimiste) des contrats et réservations.
   * @param cdr Référence pour forcer la détection des changements d'Angular.
   */
  constructor(
    private clientService: ClientService,
    private contractBillingService: ContractBillingService,
    private eventService: EventService,
    private bookingService: BookingRequestsService,
    private trackingStatsService: TrackingStatsService,
    private readonly localClientAccessService: LocalClientAccessService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Hook de cycle de vie appelé après la création du composant.
   * Déclenche la récupération asynchrone (et en parallèle) de toutes les données du dashboard.
   */
  ngOnInit() {
    const clientId = this.getCurrentUserId();

    if (!clientId) {
      this.loading = false;
      this.message = 'Session introuvable.';
      return;
    }

    forkJoin({
      client: this.clientService
        .getClientById(clientId)
        .pipe(catchError(() => of(null))),
      contracts: this.contractBillingService
        .getClientContracts(clientId)
        .pipe(catchError(() => of([]))),
      events: this.eventService
        .getEvents()
        .pipe(catchError(() => of([]))),
      tracking: this.trackingStatsService
        .getClientTrackingStats(clientId)
        .pipe(catchError(() => of(null))),
    }).subscribe(({ client, contracts, events, tracking }) => {
      this.client = client;
      this.apiContracts = Array.isArray(contracts) ? contracts : [];
      this.availableEvents = Array.isArray(events) ? events : [];
      this.applyLocalClientState(clientId);
      this.weeklySeries = this.extractWeeklySeries(tracking);
      this.loading = false;

      if (!client) {
        this.message = 'Impossible de charger votre profil client.';
      }

      this.cdr.markForCheck();
    });
  }

  /**
   * Hook de cycle de vie appelé une fois que la vue du composant a été entièrement initialisée.
   * Configure l'observateur d'intersection pour les animations de type "reveal".
   */
  ngAfterViewInit() {
    this.observeRevealSections();
    this.revealChangesSub = this.revealSections.changes.subscribe(() =>
      this.observeRevealSections(),
    );
  }

  /**
   * Hook de cycle de vie appelé juste avant la destruction du composant.
   * Nettoie les observateurs et abonnements pour éviter les fuites de mémoire.
   */
  ngOnDestroy() {
    this.revealObserver?.disconnect();
    this.revealChangesSub?.unsubscribe();
  }

  /**
   * Annule la réservation de la prochaine séance (API ou locale).
   * Gère également le feedback visuel via la propriété `message`.
   */
  cancelNextSession() {
    const eventId = Number(this.nextSession?.id);
    const clientId = this.getCurrentUserId();

    if (!eventId) {
      return;
    }

    if (this.nextSession?.local_only && clientId) {
      const cancelled = this.localClientAccessService.cancelLocalBooking(
        clientId,
        eventId,
      );

      this.message = cancelled
        ? 'Votre désinscription locale a bien été prise en compte.'
        : "Impossible d'annuler cette séance locale pour le moment.";
      this.applyLocalClientState(clientId);
      this.cdr.markForCheck();
      return;
    }

    this.bookingService.cancelBooking(eventId).subscribe({
      next: () => {
        this.message = 'Votre désinscription a bien été prise en compte.';
        this.nextSession = null;
        this.cdr.markForCheck();
      },
      error: () => {
        this.message =
          "Le backend n'est pas disponible pour annuler la séance pour le moment.";
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Calcule et retourne un résumé consolidé des contrats en cours du client.
   * Indique s'il y a un abonnement illimité actif, ou le nombre total de crédits (séances) restants.
   * * @returns Un objet contenant les sessions restantes, la date de validité, et le mode de contrat.
   */
  get contractSummary() {
    const now = new Date();
    const activeSubscription = this.contracts.find((contract) => {
      if (contract?.offer?.type_item !== 'abonnement') {
        return false;
      }

      const validity =
        contract?.end_date ??
        contract?.date_fin ??
        contract?.expires_at ??
        contract?.date_expiration ??
        null;

      return !validity || new Date(validity) > now;
    });

    const packContracts = this.contracts.filter(
      (contract) =>
        contract?.offer?.type_item === 'pack_seance' &&
        contract?.statut !== 'annule' &&
        contract?.statut !== 'expire',
    );

    const totalRemainingSessions = packContracts.reduce((total, contract) => {
      const remaining =
        Number(
          contract?.seances_restantes ??
            contract?.remaining_sessions ??
            contract?.sessions_remaining ??
            contract?.offer?.session_count ??
            contract?.total_sessions ??
            0,
        ) || 0;

      return total + Math.max(remaining, 0);
    }, 0);

    const hasPackCredits = totalRemainingSessions > 0;

    return {
      remainingSessions: activeSubscription ? 'Illimite' : totalRemainingSessions,
      validityDate: this.formatValidityDate(
        activeSubscription?.end_date ??
          activeSubscription?.date_fin ??
          activeSubscription?.date_expiration ??
          activeSubscription?.expires_at ??
          null,
      ),
      contractMode: activeSubscription
        ? 'Abonnement illimité actif'
        : hasPackCredits
          ? `${packContracts.length} pack${packContracts.length > 1 ? 's' : ''} en consommation`
          : 'Aucun contrat actif',
    };
  }

  /**
   * Récupère la valeur maximale de la série hebdomadaire pour dimensionner correctement le graphique.
   * * @returns La valeur max (avec un minimum de 1 pour éviter les divisions par zéro).
   */
  get maxWeeklyValue() {
    return Math.max(...this.weeklySeries, 1);
  }

  /**
   * Retourne le titre de l'objectif sportif du client, ou une valeur par défaut.
   */
  get objectiveTitle() {
    const objective = this.displayText(this.client?.objectifs, '');
    return objective || 'Objectif à définir';
  }

  /**
   * Retourne le sous-titre expliquant l'objectif ou invitant à le définir, en incluant le nom du coach si possible.
   */
  get objectiveSubtitle() {
    const objective = this.displayText(this.client?.objectifs, '');
    const coachName = this.getAssignedCoachName();

    if (objective) {
      return coachName
        ? `Suivi avec ${coachName}`
        : 'Objectif enregistre dans votre profil client';
    }

    return coachName
      ? 'Renseignez votre objectif dans Mon profil santé pour guider votre coach.'
      : 'Renseignez votre objectif dans Mon profil santé pour personnaliser vos séances.';
  }

  /**
   * Génère les notifications intelligentes à afficher sur le tableau de bord
   * en fonction des séances à venir, des crédits restants et des dates de péremption.
   * * @returns Un tableau contenant jusqu'à 3 notifications formatées.
   */
  get dashboardNotifications(): DashboardNotification[] {
    const notifications: DashboardNotification[] = [];
    const sessionDateRaw = this.nextSession?.start_date ?? this.nextSession?.start ?? null;
    const summary = this.contractSummary;
    const remaining =
      summary.remainingSessions === 'Illimite'
        ? 'Illimite'
        : Number(summary.remainingSessions ?? 0) || 0;
    const nearestExpiry = this.getNearestValidityDate();

    if (this.nextSession) {
      notifications.push({
        id: 'next-session',
        title: 'Prochaine séance confirmée',
        message: `${this.getNextSessionTitle()} le ${this.formatSessionDate(
          sessionDateRaw,
        )} a ${this.formatSessionTime(sessionDateRaw)}.`,
        tone: 'success',
      });
    } else {
      notifications.push({
        id: 'next-step',
        title: 'Aucun créneau réservé',
        message:
          'Choisissez un coach disponible dans Programmes pour planifier votre prochaine séance.',
        tone: 'info',
      });
    }

    if (remaining === 'Illimite') {
      notifications.push({
        id: 'unlimited',
        title: 'Abonnement actif',
        message:
          'Votre abonnement illimité est actif. Vous pouvez réserver vos prochains créneaux librement.',
        tone: 'success',
      });
    } else if (remaining <= 0) {
      notifications.push({
        id: 'credits-empty',
        title: 'Crédits épuisés',
        message:
          "Vous n'avez plus de séance disponible. Achetez un nouveau pack pour continuer à réserver.",
        tone: 'warning',
      });
    } else if (remaining <= 2) {
      notifications.push({
        id: 'credits-low',
        title: 'Crédits bientôt épuisés',
        message: `Il vous reste ${remaining} séance${remaining > 1 ? 's' : ''} sur votre offre active.`,
        tone: 'warning',
      });
    } else {
      notifications.push({
        id: 'credits-ok',
        title: 'Crédits disponibles',
        message: `Il vous reste ${remaining} séance${remaining > 1 ? 's' : ''} pour vos prochaines réservations.`,
        tone: 'info',
      });
    }

    if (nearestExpiry) {
      const dayDiff = Math.max(
        Math.ceil(
          (nearestExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
        ),
        0,
      );

      notifications.push({
        id: 'validity',
        title: dayDiff <= 7 ? 'Validité à surveiller' : 'Offre active',
        message:
          dayDiff <= 7
            ? `Votre offre active se termine le ${this.formatValidityDate(
                nearestExpiry.toISOString(),
              )}.`
            : `Votre offre reste valide jusqu'au ${this.formatValidityDate(
                nearestExpiry.toISOString(),
              )}.`,
        tone: dayDiff <= 7 ? 'warning' : 'info',
      });
    }

    return notifications.slice(0, 3);
  }

  /**
   * Récupère de manière sécurisée le titre de la prochaine séance.
   */
  getNextSessionTitle() {
    return this.displayText(
      this.nextSession?.title || this.nextSession?.name,
      'Séance à venir',
    );
  }

  /**
   * Récupère de manière sécurisée le nom du coach animant la prochaine séance.
   */
  getNextSessionCoach() {
    const coachFullName = `${this.nextSession?.coach?.prenom ?? ''} ${
      this.nextSession?.coach?.nom ?? ''
    }`.trim();

    return this.displayText(
      this.nextSession?.coach_name || coachFullName,
      'Non renseigné',
    );
  }

  /**
   * Récupère de manière sécurisée la salle de la prochaine séance.
   */
  getNextSessionRoom() {
    return this.displayText(
      this.nextSession?.room_name || this.nextSession?.salle?.nom,
      'A confirmer',
    );
  }

  /**
   * Formate une heure de séance.
   * * @param value Date brute.
   * @returns L'heure formatée en HH:mm (fr-FR).
   */
  formatSessionTime(value: string | Date | null | undefined) {
    if (!value) {
      return '-';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return '-';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(parsed);
  }

  /**
   * Formate la date d'une séance.
   * * @param value Date brute.
   * @returns La date formatée en JJ/MM/AAAA (fr-FR).
   */
  formatSessionDate(value: string | Date | null | undefined) {
    if (!value) {
      return '-';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return '-';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(parsed);
  }

  /**
   * Extrait les statistiques de la semaine courante (ex: calories ou fréquences)
   * et force un format de tableau de 7 valeurs numériques.
   * * @param tracking Objet contenant les statistiques.
   * @returns Un tableau garanti de 7 nombres (un par jour de la semaine).
   */
  private extractWeeklySeries(tracking: any): number[] {
    const rawSeries =
      tracking?.weeklyCalories ??
      tracking?.weeklySessions ??
      tracking?.week ??
      tracking?.series;

    if (Array.isArray(rawSeries) && rawSeries.length) {
      const values = rawSeries.map((value) => Number(value) || 0).slice(-7);
      while (values.length < 7) {
        values.unshift(0);
      }
      return values;
    }

    return [0, 0, 0, 0, 0, 0, 0];
  }

  /**
   * Isole l'événement le plus proche dans le temps parmi les événements confirmés ou en attente.
   * * @param events Liste complète des événements.
   * @returns L'événement suivant ou null.
   */
  private computeNextSession(events: any[]) {
    const upcoming = [...events]
      .filter((event) =>
        ['confirme', 'liste_attente', 'realise'].includes(event?.booking_status ?? '')
      )
      .filter((event) => new Date(event?.start_date ?? event?.start ?? 0) > new Date())
      .sort(
        (left, right) =>
          new Date(left?.start_date ?? left?.start ?? 0).getTime() -
          new Date(right?.start_date ?? right?.start ?? 0).getTime()
      );

    return upcoming[0] ?? null;
  }

  /**
   * Formate la date de validité d'un contrat ou affiche un message de secours.
   * * @param value La date brute.
   * @returns La chaîne de caractères formatée.
   */
  private formatValidityDate(value: string | null) {
    if (!value) {
      return 'A définir';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return 'A définir';
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(parsed);
  }

  /**
   * Sécurise l'affichage textuel en appliquant une valeur de secours et en tentant de réparer l'encodage.
   * * @param value Valeur brute pouvant être undefined/null.
   * @param fallback Chaîne de remplacement par défaut.
   * @returns La chaîne réparée ou le fallback.
   */
  private displayText(value: unknown, fallback: string) {
    const raw = String(value ?? '').trim();
    if (!raw) {
      return fallback;
    }

    return this.repairEncoding(raw);
  }

  /**
   * Tente de réparer les problèmes de double encodage UTF-8 fréquents avec les API.
   * * @param value Chaîne de caractères avec un encodage corrompu (ex: Ã© pour é).
   * @returns Chaîne nettoyée.
   */
  private repairEncoding(value: string) {
    if (!value.includes('\u00C3') && !value.includes('\u00C2')) {
      return value;
    }

    try {
      const bytes = Uint8Array.from(
        Array.from(value).map((char) => char.charCodeAt(0) & 0xff),
      );
      const decoded = new TextDecoder('utf-8').decode(bytes);
      return decoded.includes('\uFFFD') ? value : decoded;
    } catch {
      return value;
    }
  }

  /**
   * Applique les altérations d'état local (réservations/achats récents non synchronisés).
   * * @param clientId ID du client connecté.
   */
  private applyLocalClientState(clientId: number | null) {
    this.contracts = this.localClientAccessService.mergeContracts(
      this.apiContracts,
      clientId,
    );
    this.nextSession = this.computeNextSession(
      this.localClientAccessService.applyLocalBookings(
        this.availableEvents,
        clientId,
      ),
    );
  }

  /**
   * Récupère le nom du coach attitré au client.
   * * @returns Nom complet du coach ou chaîne vide.
   */
  private getAssignedCoachName() {
    const coachFullName = `${this.client?.coach?.prenom ?? ''} ${
      this.client?.coach?.nom ?? ''
    }`.trim();

    return this.displayText(
      this.client?.coach_name || coachFullName,
      '',
    );
  }

  /**
   * Trouve la date d'expiration de contrat la plus proche parmi tous les contrats actifs.
   * * @returns L'objet Date le plus proche, ou null.
   */
  private getNearestValidityDate() {
    const now = new Date();

    const dates = this.contracts
      .map((contract) =>
        contract?.end_date ??
        contract?.date_fin ??
        contract?.date_expiration ??
        contract?.expires_at ??
        null,
      )
      .filter(Boolean)
      .map((value) => new Date(value))
      .filter((date) => !Number.isNaN(date.getTime()) && date > now)
      .sort((left, right) => left.getTime() - right.getTime());

    return dates[0] ?? null;
  }

  /**
   * Extrait l'ID du client courant via le décodage du jeton JWT local.
   * * @returns Le numéro ID de l'utilisateur, ou null si introuvable.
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
   * Initialise un `IntersectionObserver` sur les éléments ayant la directive de "reveal"
   * pour déclencher des classes CSS (`is-visible`) au moment du scroll.
   */
  private observeRevealSections() {
    const elements = this.revealSections?.toArray().map((item) => item.nativeElement) ?? [];

    if (!elements.length) {
      return;
    }

    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    this.revealObserver?.disconnect();
    this.revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add('is-visible');
          this.revealObserver?.unobserve(entry.target);
        });
      },
      {
        threshold: 0.18,
        rootMargin: '0px 0px -8% 0px',
      },
    );

    elements.forEach((element, index) => {
      element.style.setProperty('--reveal-delay', `${index * 110}ms`);
      this.revealObserver?.observe(element);
    });
  }
}