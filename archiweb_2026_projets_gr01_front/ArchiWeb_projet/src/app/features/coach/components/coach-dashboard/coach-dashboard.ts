import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { catchError, forkJoin, of, timeout } from 'rxjs';
import { Client, ClientService } from '../../../../core/services/RequetesServices/client.service';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import { OfferService } from '../../../../core/services/RequetesServices/offer.service';
import { ProgrammeService } from '../../../../core/services/RequetesServices/programme.service';
import { TrackingStatsService } from '../../../../core/services/RequetesServices/tracking-stats.service';
import { Auth } from '../../../../core/services/auth.service';

/**
 * Interface représentant une alerte opérationnelle pour le coach.
 */
interface CoachAlert {
  /** Niveau de sévérité de l'alerte */
  level: 'critical' | 'warning' | 'info';
  /** Titre synthétique de l'alerte */
  title: string;
  /** Description détaillée de l'événement */
  detail: string;
}

interface RevenueTrendPoint {
  label: string;
  value: number;
  height: number;
}

interface SessionMixItem {
  label: string;
  count: number;
  share: number;
  tone: 'collective' | 'individual' | 'blocked';
}

/**
 * Composant Tableau de bord du Coach (Dashboard).
 * * @description
 * Ce composant constitue la page d'accueil de l'espace Coach. Il agrège les données 
 * de multiples services pour offrir une vue d'ensemble sur :
 * 1. **Indicateurs de performance** (Revenus, Taux d'occupation, Rétention).
 * 2. **Prochaines séances** programmées.
 * 3. **Système d'alertes** (Contrats expirant bientôt, soldes de séances faibles).
 * * Le composant filtre automatiquement toutes les données pour ne présenter que celles 
 * rattachées à l'identifiant du coach connecté.
 */
@Component({
  selector: 'app-coach-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe, DecimalPipe, DatePipe],
  templateUrl: './coach-dashboard.html',
  styleUrls: ['./coach-dashboard.scss']
})
export class CoachDashboard implements OnInit {
  /** État de chargement global du tableau de bord */
  loading = true;
  /** Identifiant unique du coach extrait de la session */
  coachId: number | null = null;

  /** Objet regroupant les indicateurs clés de performance (KPI) */
  stats = {
    weeklyRevenue: 0,
    monthlyRevenue: 0,
    yearlyRevenue: 0,
    occupancyRate: 0,
    activeClients: 0,
    retentionRate: 0,
    averageBasket: 0,
    digitalProgramSales: 0,
  };

  /** Liste des clients rattachés au coach */
  clients: Client[] = [];
  /** Catalogue des offres du coach */
  offers: any[] = [];
  /** Historique des contrats liés à la clientèle du coach */
  contracts: any[] = [];
  /** Liste des programmes d'entraînement créés */
  programmes: any[] = [];
  /** Les 5 prochaines séances à venir chronologiquement */
  upcomingEvents: any[] = [];
  /** Liste des notifications prioritaires générées */
  alerts: CoachAlert[] = [];
  revenueTrend: RevenueTrendPoint[] = [];
  sessionMix: SessionMixItem[] = [];

  constructor(
    private authService: Auth,
    private trackingStatsService: TrackingStatsService,
    private clientService: ClientService,
    private eventService: EventService,
    private offerService: OfferService,
    private programmeService: ProgrammeService,
    private contractBillingService: ContractBillingService,
    private cdr: ChangeDetectorRef,
  ) {}

  /**
   * Initialisation : Récupère le profil utilisateur pour obtenir le coachId 
   * et lance le chargement des données.
   */
  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.coachId = profile.userId;
        this.loadDashboard();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Orchestre le chargement de toutes les données du dashboard.
   * * @description
   * Utilise `forkJoin` pour exécuter 6 requêtes API en parallèle. Chaque requête est 
   * protégée par un timeout et une valeur de repli pour garantir l'affichage même 
   * en cas d'échec partiel d'un service.
   * @private
   */
  private loadDashboard(): void {
    forkJoin({
      dashboard: this.withTimeout(this.trackingStatsService.getCoachDashboardStats(), {}),
      clients: this.withTimeout(this.clientService.getClients(), []),
      events: this.withTimeout(this.eventService.getEvents(), []),
      offers: this.withTimeout(this.offerService.getAllAdmin(), []),
      programmes: this.withTimeout(this.programmeService.getProgrammes(), []),
      contracts: this.withTimeout(this.contractBillingService.getContracts(), []),
    }).subscribe({
      next: (data: any) => {
        const clients = this.ensureArray(data.clients);
        const offers = this.ensureArray(data.offers);
        const programmes = this.ensureArray(data.programmes);
        const contracts = this.ensureArray(data.contracts);
        const events = this.ensureArray(data.events);

        // Filtrage des données par périmètre Coach
        this.clients = this.filterClientsForCoach(clients);
        this.offers = this.filterOffersForCoach(offers);
        this.programmes = this.filterProgrammesForCoach(programmes);
        this.contracts = this.filterContractsForCoach(contracts);

        // Traitement du planning
        const filteredEvents = this.filterEventsForCoach(events);
        this.upcomingEvents = filteredEvents
          .filter((event: any) => new Date(event.start_time).getTime() >= Date.now())
          .sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
          .slice(0, 5);

        // Calcul final des indicateurs et alertes
        this.computeStats(filteredEvents);

        this.buildAlerts();
        
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  /** Filtre la liste des clients pour ne garder que ceux suivis par le coach connecté. @private */
  private filterClientsForCoach(clients: Client[]): Client[] {
    if (!this.coachId) return clients;
    return clients.filter((client) => !client.coach?.id || client.coach.id === this.coachId);
  }

  /** Filtre les événements d'agenda rattachés au coach. @private */
  private filterEventsForCoach(events: any[]): any[] {
    if (!this.coachId) return events;
    return events.filter((event) => !event.coach_id || event.coach_id === this.coachId);
  }

  /** Filtre les offres commerciales créées par le coach. @private */
  private filterOffersForCoach(offers: any[]): any[] {
    if (!this.coachId) return offers;
    return offers.filter((offer) => !offer.coach_id || offer.coach_id === this.coachId);
  }

  /** Filtre les programmes d'entraînement appartenant au coach. @private */
  private filterProgrammesForCoach(programmes: any[]): any[] {
    if (!this.coachId) return programmes;
    return programmes.filter((programme) => !programme.coach_id || programme.coach_id === this.coachId);
  }

  /** Filtre les contrats en fonction de la liste des clients filtrés. @private */
  private filterContractsForCoach(contracts: any[]): any[] {
    const clientIds = new Set(this.clients.map((client) => client.user_id));
    return contracts.filter((contract) => clientIds.has(contract.client_id));
  }

  /**
   * Calcule les statistiques financières et opérationnelles.
   * * @description
   * En complément des données reçues du service `TrackingStats`, cette méthode 
   * effectue des calculs manuels sur les contrats et les événements pour 
   * assurer des stats fraîches (Revenu, Taux de rétention, Panier moyen).
   * @private
   */
  private computeStats(events: any[]): void {
    const now = new Date();
    const weekAgo = new Date(now); weekAgo.setDate(now.getDate() - 7);
    const monthAgo = new Date(now); monthAgo.setMonth(now.getMonth() - 1);
    const yearAgo = new Date(now); yearAgo.setFullYear(now.getFullYear() - 1);


    /** Helper pour calculer le revenu sur une période donnée à partir des contrats */
    const billableContracts = this.contracts.filter((contract) => this.isBillableContract(contract));
    const revenueFromContracts = (since: Date) =>
      billableContracts
        .filter((contract) => new Date(contract.date_achat).getTime() >= since.getTime())
        .reduce((sum, contract) => sum + this.getOfferPrice(contract.offer), 0);

    const reservableEvents = events.filter((event) => this.isReservableEvent(event));
    const totalCapacity = reservableEvents.reduce((sum, event) => sum + Number(event.max_participants || 0), 0);
    const totalBookings = reservableEvents.reduce((sum, event) => sum + this.getConfirmedBookingCount(event), 0);

    const activeClientIds = new Set(
      this.contracts
        .filter((contract) => this.isActiveContract(contract))
        .map((contract) => Number(contract.client_id || contract.client?.id || 0))
        .filter(Boolean),
    );

    const contractsByClient = new Map<number, number>();
    for (const contract of billableContracts) {
      const clientId = Number(contract.client_id || contract.client?.id || 0);
      if (!clientId) {
        continue;
      }
      contractsByClient.set(clientId, (contractsByClient.get(clientId) || 0) + 1);
    }

    const repeatClients = Array.from(contractsByClient.values()).filter((count) => count >= 2).length;
    const digitalContracts = billableContracts.filter((contract) => contract.offer?.type_item === 'programme_digital').length;
    const totalRevenueAllTime = billableContracts.reduce((sum, contract) => sum + this.getOfferPrice(contract.offer), 0);

    this.stats.weeklyRevenue = revenueFromContracts(weekAgo);
    this.stats.monthlyRevenue = revenueFromContracts(monthAgo);
    this.stats.yearlyRevenue = revenueFromContracts(yearAgo);
    this.stats.occupancyRate = totalCapacity ? (totalBookings / totalCapacity) * 100 : 0;
    this.stats.activeClients = activeClientIds.size;
    this.stats.retentionRate = contractsByClient.size ? (repeatClients / contractsByClient.size) * 100 : 0;
    this.stats.averageBasket = billableContracts.length ? totalRevenueAllTime / billableContracts.length : 0;
    this.stats.digitalProgramSales = digitalContracts;
    this.revenueTrend = this.buildRevenueTrend(billableContracts);
    this.sessionMix = this.buildSessionMix(
      events.filter((event) =>
        this.isReservableEvent(event) && new Date(event.start_time).getTime() >= Date.now(),
      ),
    );
  }

  /**
   * Analyse les contrats et le contenu pour générer des alertes opérationnelles.
   * * @description
   * - Alertes critiques : Contrats expirant sous 14 jours.
   * - Alertes warnings : Clients ayant moins de 2 séances restantes.
   * - Alertes info : Présence de contenu non publié.
   * @private
   */
  private buildAlerts(): void {
    const expiringContracts = this.contracts.filter((contract) => {
      if (!contract.date_expiration) return false;
      const daysLeft = Math.ceil((new Date(contract.date_expiration).getTime() - Date.now()) / 86400000);
      return daysLeft >= 0 && daysLeft <= 14;
    });

    const almostEmptyContracts = this.contracts.filter(
      (contract) => Number(contract.seances_restantes ?? 0) > 0 && Number(contract.seances_restantes) <= 2,
    );

    const unpublishedContent = this.programmes.filter((programme) => !programme.is_public).length;

    this.alerts = [
      ...expiringContracts.slice(0, 3).map((contract) => ({
        level: 'critical' as const,
        title: `Expiration proche: ${contract.offer?.name || 'contrat'}`,
        detail: `${contract.client?.prenom || 'Client'} expire le ${contract.date_expiration}.`,
      })),
      ...almostEmptyContracts.slice(0, 2).map((contract) => ({
        level: 'warning' as const,
        title: `Solde faible: ${contract.offer?.name || 'pack'}`,
        detail: `${contract.seances_restantes} seance(s) restante(s) pour ${contract.client?.prenom || 'un client'}.`,
      })),
    ];

    if (!this.alerts.length) {
      this.alerts.push({
        level: 'info',
        title: 'Alerte operationnelle',
        detail: unpublishedContent
          ? `${unpublishedContent} programme(s) restent en prive avant diffusion.`
          : 'Aucune expiration critique detectee cette semaine.',
      });
    }
  }

  /** Retourne le prix d'une offre. @private */
  private getOfferPrice(offer: any): number {
    return Number(offer?.price || 0);
  }

  /** Encapsule un Observable avec un timeout et un repli en cas d'erreur. @private */
  formatEventType(type: string | null | undefined): string {
    switch (type) {
      case 'seance_individuelle':
        return 'Seance individuelle';
      case 'seance_collective':
        return 'Seance collective';
      case 'indisponibilite':
        return 'Indisponibilite';
      case 'conge':
        return 'Conge';
      default:
        return type || 'Type inconnu';
    }
  }

  showEventLocation(event: any): boolean {
    return !['indisponibilite', 'conge'].includes(String(event?.type_event || ''));
  }

  get occupancyRingOffset(): number {
    const safeRate = Math.max(0, Math.min(100, Number(this.stats.occupancyRate || 0)));
    const circumference = 2 * Math.PI * 52;
    return circumference - (safeRate / 100) * circumference;
  }

  private isBillableContract(contract: any): boolean {
    return contract?.statut !== 'annule';
  }

  private isActiveContract(contract: any): boolean {
    return ['actif', 'epuise'].includes(String(contract?.statut || ''));
  }

  private isReservableEvent(event: any): boolean {
    return ['seance_individuelle', 'seance_collective'].includes(String(event?.type_event || ''));
  }

  private getConfirmedBookingCount(event: any): number {
    if (!Array.isArray(event?.bookings)) {
      return Number(event?.confirmed_bookings || event?.current_bookings || 0);
    }

    return event.bookings.filter((booking: any) =>
      ['confirme', 'realise'].includes(String(booking?.statut || '')),
    ).length;
  }

  private buildRevenueTrend(contracts: any[]): RevenueTrendPoint[] {
    const monthLabels = ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aou', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const buckets: Array<{ label: string; key: string; value: number }> = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const year = date.getFullYear();
      const month = date.getMonth();
      buckets.push({
        label: monthLabels[month],
        key: `${year}-${month}`,
        value: 0,
      });
    }

    for (const contract of contracts) {
      const purchaseDate = new Date(contract.date_achat);
      const bucketKey = `${purchaseDate.getFullYear()}-${purchaseDate.getMonth()}`;
      const bucket = buckets.find((item) => item.key === bucketKey);
      if (bucket) {
        bucket.value += this.getOfferPrice(contract.offer);
      }
    }

    const maxValue = Math.max(...buckets.map((item) => item.value), 0);

    return buckets.map((bucket) => ({
      label: bucket.label,
      value: bucket.value,
      height: maxValue ? Math.max(14, (bucket.value / maxValue) * 100) : 14,
    }));
  }

  private buildSessionMix(events: any[]): SessionMixItem[] {
    const definitions: Array<{ label: string; type: string; tone: SessionMixItem['tone'] }> = [
      { label: 'Collectives', type: 'seance_collective', tone: 'collective' },
      { label: 'Individuelles', type: 'seance_individuelle', tone: 'individual' },
    ];

    const total = events.length || 1;

    return definitions.map((definition) => {
      const count = events.filter((event) => String(event?.type_event || '') === definition.type).length;
      return {
        label: definition.label,
        count,
        share: (count / total) * 100,
        tone: definition.tone,
      };
    });
  }

  private withTimeout<T>(source$: any, fallback: T) {
    return source$.pipe(
      timeout(8000),
      catchError(() => of(fallback)),
    );
  }

  /** Sécurise le type array d'une valeur inconnue. @private */
  private ensureArray(value: unknown): any[] {
    return Array.isArray(value) ? value : [];
  }
}