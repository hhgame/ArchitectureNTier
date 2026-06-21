import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, of } from 'rxjs';
import { Auth } from '../../../../core/services/auth.service';
import { MessageRequestsService } from '../../../../core/services/RequetesServices/message-requests.service';
import { TrackingStatsService } from '../../../../core/services/RequetesServices/tracking-stats.service';
import { Client, ClientService } from '../../../../core/services/RequetesServices/client.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import {
  CoachLocalStateService,
  CoachPartnership,
} from '../../services/coach-local-state.service';

/**
 * Composant de suivi et de pilotage client pour le Coach.
 * * @description
 * Ce composant centralise la gestion de la relation client-coach :
 * 1. **Visualisation des indicateurs** : Récupère les données de tracking (calories, cardio, etc.) du client sélectionné.
 * 2. **Messagerie intégrée** : Permet de consulter l'historique et d'envoyer des messages directs au client.
 * 3. **Synchronisation externe** : Permet de simuler/forcer la synchronisation de données (Garmin, etc.).
 * 4. **Gestion de partenariats** : Permet de déclarer des collaborations avec d'autres coachs (partage de revenus, agenda partagé).
 */
@Component({
  selector: 'app-coach-tracking-view',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './coach-tracking-view.html',
  styleUrls: ['./coach-tracking-view.scss'],
})
export class CoachTrackingView implements OnInit {
  /** Identifiant du coach connecté extrait du profil */
  coachId: number | null = null;
  /** Liste des clients rattachés au coach */
  clients: Client[] = [];
  /** Liste des autres coachs disponibles pour des partenariats */
  coaches: any[] = [];
  /** ID du client dont on consulte actuellement les statistiques */
  selectedClientId = 0;
  /** ID du coach partenaire sélectionné pour un nouveau partenariat */
  selectedPartnerCoachId = 0;
  /** Statistiques de performance et de santé du client sélectionné */
  trackingStats: any = null;
  /** Historique des messages échangés avec le client sélectionné */
  messages: any[] = [];
  /** Liste des partenariats actifs déclarés localement */
  partnerships: CoachPartnership[] = [];

  /** Modèle de données pour le formulaire de synchronisation des données santé */
  syncForm = {
    clientId: 0,
    source: 'garmin',
    distance: 5,
    heartRate: 75,
    calories: 350,
  };

  /** Modèle de données pour l'envoi d'un message rapide */
  messageForm = {
    receiverId: 0,
    content: '',
  };

  /** Modèle de données pour la création d'un partenariat entre coachs */
  partnershipForm = {
    coachId: 0,
    coachName: '',
    type: 'partage_revenus' as 'sous_traitance' | 'partage_revenus' | 'agenda_partage',
    revenueShare: 20,
    sharedAgenda: true,
    notes: '',
  };

  constructor(
    private authService: Auth,
    private clientService: ClientService,
    private userService: UserService,
    private trackingStatsService: TrackingStatsService,
    private messageRequestsService: MessageRequestsService,
    private localStateService: CoachLocalStateService,
    private cdr: ChangeDetectorRef,
  ) {}

  /**
   * Initialisation du composant.
   * Récupère le profil du coach et lance le chargement des données initiales.
   */
  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.coachId = profile.userId;
        this.loadData();
      },
    });
  }

  /**
   * Charge les clients, les coachs et les partenariats en parallèle.
   * Filtre les clients pour ne garder que ceux du coach et les coachs tiers pour les partenariats.
   */
  loadData(): void {
    forkJoin({
      clients: this.clientService.getClients().pipe(catchError(() => of([]))),
      users: this.userService.getAllUsers().pipe(catchError(() => of([]))),
    }).subscribe((data: any) => {
      this.clients = (data.clients || []).filter((client: Client) => !this.coachId || client.coach?.id === this.coachId || !client.coach?.id);
      this.coaches = (data.users || []).filter((user: any) => user.role_id === 2 && user.id !== this.coachId);
      this.partnerships = this.localStateService.getPartnerships();
      
      if (this.selectedClientId) {
        this.selectClient(this.selectedClientId);
      } else if (this.clients.length) {
        this.selectClient(this.clients[0].user_id);
      }
      this.cdr.detectChanges();
    });
  }

  /**
   * Sélectionne un client pour afficher ses statistiques et sa conversation.
   * Récupère les données de tracking et les messages via forkJoin.
   * @param clientId L'identifiant utilisateur du client à consulter.
   */
  selectClient(clientId: number): void {
    if (!clientId) {
      this.selectedClientId = 0;
      this.trackingStats = null;
      this.messages = [];
      this.cdr.detectChanges();
      return;
    }

    this.selectedClientId = clientId;
    this.syncForm.clientId = clientId;
    this.messageForm.receiverId = clientId;

    forkJoin({
      stats: this.trackingStatsService.getClientTrackingStats(clientId).pipe(catchError(() => of(null))),
      messages: this.messageRequestsService.getConversation(clientId).pipe(catchError(() => of([]))),
    }).subscribe((data: any) => {
      this.trackingStats = this.normalizeTrackingStats(data.stats);
      this.messages = data.messages || [];
      this.cdr.detectChanges();
    });
  }

  /**
   * Envoie les données du formulaire de synchronisation au service de tracking.
   * Rafraîchit les statistiques du client après la réussite de l'opération.
   */
  syncTracking(): void {
    if (!this.syncForm.clientId || this.syncForm.clientId < 1) {
      return;
    }

    this.trackingStatsService.syncTrackingData(this.syncForm).subscribe({
      next: () => {
        this.trackingStats = this.buildOptimisticTrackingStats(this.syncForm, this.trackingStats);
        this.cdr.detectChanges();
        this.selectClient(this.syncForm.clientId);
      },
      error: () => undefined,
    });
  }

  /**
   * Envoie un message au client sélectionné.
   * Réinitialise le champ de texte et recharge la conversation après l'envoi.
   */
  sendMessage(): void {
    if (!this.messageForm.receiverId || !this.messageForm.content.trim()) {
      return;
    }

    this.messageRequestsService.sendMessage(this.messageForm.receiverId, this.messageForm.content).subscribe({
      next: () => {
        this.messageForm.content = '';
        this.selectClient(this.messageForm.receiverId);
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });
  }

  /**
   * Enregistre un partenariat avec un autre coach dans l'état local.
   * Identifie le coach partenaire par son ID pour récupérer son nom complet.
   */
  savePartnership(): void {
    const coach = this.coaches.find((item) => item.id === Number(this.partnershipForm.coachId));
    if (!coach) {
      return;
    }

    this.localStateService.savePartnership({
      coachId: coach.id,
      coachName: `${coach.prenom} ${coach.nom}`,
      type: this.partnershipForm.type,
      revenueShare: Number(this.partnershipForm.revenueShare || 0),
      sharedAgenda: this.partnershipForm.sharedAgenda,
      notes: this.partnershipForm.notes,
    });

    // Réinitialisation du formulaire
    this.partnershipForm = {
      coachId: 0,
      coachName: '',
      type: 'partage_revenus',
      revenueShare: 20,
      sharedAgenda: true,
      notes: '',
    };
    this.partnerships = this.localStateService.getPartnerships();
    this.cdr.detectChanges();
  }

  /**
   * Supprime un partenariat existant par son identifiant unique.
   * @param id L'identifiant (string) du partenariat à supprimer.
   */
  deletePartnership(id: string): void {
    this.localStateService.deletePartnership(id);
    this.partnerships = this.localStateService.getPartnerships();
    this.cdr.detectChanges();
  }

  /** Récupération du label de l'auteur */
  getMessageAuthorLabel(message: any): string {
    const senderId = Number(message?.sender?.id ?? message?.sender_id ?? 0);
    return senderId === Number(this.coachId) ? 'Coach' : 'Client';
  }

  /** Transformation des données de tracking */
  private normalizeTrackingStats(stats: any): any {
    if (!stats) {
      return {
        distance: 0,
        heartRate: 0,
        calories: 0,
        time: 0,
      };
    }

    const summaryMap = new Map<string, any>(
      Array.isArray(stats.summary)
        ? stats.summary.map((item: any) => [item.type, item])
        : [],
    );

    const weeklyDistance = Array.isArray(stats.weeklyDistance)
      ? stats.weeklyDistance.reduce((total: number, value: number) => total + (Number(value) || 0), 0)
      : Number(stats.distance || stats.distance_hebdo || 0);

    const weeklyCalories = Array.isArray(stats.weeklyCalories)
      ? stats.weeklyCalories.reduce((total: number, value: number) => total + (Number(value) || 0), 0)
      : Number(stats.calories || 0);

    const distanceSummary = Number(summaryMap.get('distance_hebdo')?.total || 0);
    const caloriesSummary = Number(summaryMap.get('calories')?.total || 0);
    const timeSummary = Number(summaryMap.get('temps')?.total || 0);
    const heartRateAverage = Number(
      summaryMap.get('fc_repos')?.moyenne
      || summaryMap.get('fc_moyenne')?.moyenne
      || 0,
    );

    return {
      distance: weeklyDistance || distanceSummary || 0,
      heartRate: Math.round(
        heartRateAverage || Number(stats.restingHeartRate || stats.heartRate || stats.fc_moyenne || 0),
      ),
      calories: weeklyCalories || caloriesSummary || 0,
      time: Number(stats.time || stats.temps || timeSummary || 0),
      raw: stats,
    };
  }

  /** Création d'indicateur de tracking */
  private buildOptimisticTrackingStats(syncForm: any, currentStats: any): any {
    const normalizedCurrent = this.normalizeTrackingStats(currentStats);

    return {
      ...normalizedCurrent,
      distance: Number(normalizedCurrent.distance || 0) + Number(syncForm.distance || 0),
      heartRate: Number(syncForm.heartRate || normalizedCurrent.heartRate || 0),
      calories: Number(normalizedCurrent.calories || 0) + Number(syncForm.calories || 0),
    };
  }
}

