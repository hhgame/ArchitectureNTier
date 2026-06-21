import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, of } from 'rxjs';
import { Auth } from '../../../../core/services/auth.service';
import { Client, ClientService } from '../../../../core/services/RequetesServices/client.service';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import { TagService } from '../../../../core/services/RequetesServices/tag.service';
import { CoachLocalStateService } from '../../services/coach-local-state.service';

/**
 * Composant de gestion de la liste des clients pour le Coach.
 * * @description
 * Ce composant permet au coach de :
 * 1. Visualiser et filtrer son portefeuille clients (actifs/archivés/par tags).
 * 2. Gérer les fiches clients (Création, Édition, Détails approfondis).
 * 3. Assigner des tags de couleur pour segmenter la base.
 * 4. Consulter rapidement l'état des contrats et l'historique des séances par client.
 */
@Component({
  selector: 'app-coach-client-list',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './coach-client-list.html',
  styleUrls: ['./coach-client-list.scss'],
})
export class CoachClientList implements OnInit {
  /** État de chargement initial des données */
  loading = true;
  /** Identifiant du coach connecté */
  coachId: number | null = null;
  /** Liste brute de tous les clients rattachés */
  clients: Client[] = [];
  /** Liste des clients après application des filtres de recherche et de statut */
  filteredClients: Client[] = [];
  /** Catalogue des tags disponibles */
  tags: any[] = [];
  /** Liste globale des contrats pour le calcul des soldes de séances */
  contracts: any[] = [];
  /** Liste globale des événements pour l'historique des séances */
  events: any[] = [];
  /** Set des IDs clients archivés localement */
  archivedIds = new Set<number>();

  /** Terme de recherche textuelle (nom, prénom, objectifs) */
  searchTerm = '';
  /** ID du tag sélectionné pour le filtrage ('all' par défaut) */
  selectedTagId = 'all';
  /** Filtre de statut ('active', 'archived', 'all') */
  selectedStatus = 'active';

  /** Contrôle l'ouverture du panneau latéral (formulaire/détail) */
  isFormOpen = false;
  /** Contrôle l'ouverture de la modale de gestion de la bibliothèque de tags */
  isTagLibraryOpen = false;
  /** Mode actuel du formulaire client */
  formMode: 'create' | 'detail' | 'edit' = 'create';
  /** Client actuellement sélectionné pour l'affichage ou l'édition */
  selectedClient: Client | null = null;
  /** Message d'erreur lors d'une tentative de suppression de tag */
  tagDeleteMessage = '';
  /** Modèle pour la création d'un nouveau tag */
  newTag = { libelle: '', couleur: '#0f6cbd' };
  /** Liste des IDs de tags sélectionnés dans le formulaire client */
  selectedFormTagIds: number[] = [];
  /** Données liées au formulaire client (ngModels) */
  clientForm: any = this.createEmptyClient();

  constructor(
    private authService: Auth,
    private clientService: ClientService,
    private tagService: TagService,
    private contractBillingService: ContractBillingService,
    private eventService: EventService,
    private localStateService: CoachLocalStateService,
    private cdr: ChangeDetectorRef,
  ) {}

  /**
   * Initialisation : Récupère le profil du coach pour filtrer les données à venir.
   */
  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.coachId = profile.userId;
        this.loadData();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Charge l'intégralité des données nécessaires via forkJoin.
   * Récupère clients, tags, contrats et événements simultanément.
   */
  loadData(): void {
    this.archivedIds = new Set(this.localStateService.getArchivedClientIds());

    forkJoin({
      clients: this.clientService.getClients().pipe(catchError(() => of([]))),
      tags: this.tagService.getTags().pipe(catchError(() => of([]))),
      contracts: this.contractBillingService.getContracts().pipe(catchError(() => of([]))),
      events: this.eventService.getEvents().pipe(catchError(() => of([]))),
    }).subscribe((data: any) => {
      this.clients = (data.clients || []).filter((client: Client) => this.isMine(client));
      this.tags = data.tags || [];
      this.contracts = data.contracts || [];
      this.events = data.events || [];
      this.applyFilters();
      this.loading = false;
      this.cdr.detectChanges();
    });
  }

  /**
   * Applique la logique de filtrage sur la liste des clients.
   * Gère le statut (archivé), la recherche textuelle et les tags.
   */
  applyFilters(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredClients = this.clients.filter((client) => {
      const archived = this.archivedIds.has(client.user_id);
      const matchesStatus =
        this.selectedStatus === 'all' ||
        (this.selectedStatus === 'archived' && archived) ||
        (this.selectedStatus === 'active' && !archived);
      const matchesSearch =
        !term ||
        `${client.user?.prenom || ''} ${client.user?.nom || ''}`.toLowerCase().includes(term) ||
        `${client.objectifs || ''}`.toLowerCase().includes(term);
      const matchesTag =
        this.selectedTagId === 'all' ||
        this.getClientTags(client).some((tag: any) => String(tag.id) === this.selectedTagId);

      return matchesStatus && matchesSearch && matchesTag;
    });
  }

  /**
   * Ouvre le formulaire en mode création de client.
   */
  openCreate(): void {
    this.formMode = 'create';
    this.selectedClient = null;
    this.clientForm = this.createEmptyClient();
    this.selectedFormTagIds = [];
    this.isFormOpen = true;
    this.cdr.detectChanges();
  }

  /**
   * Affiche la fiche détaillée d'un client (mode lecture seule).
   * @param client Le client à afficher.
   */
  openDetail(client: Client): void {
    this.formMode = 'detail';
    this.selectedClient = client;
    this.clientForm = this.buildClientForm(client);
    this.selectedFormTagIds = this.getClientTags(client).map((tag) => Number(tag.id));
    this.isFormOpen = true;
    this.cdr.detectChanges();
  }

  /**
   * Ouvre le formulaire en mode édition pour un client existant.
   * @param client Le client à modifier.
   */
  openEdit(client: Client): void {
    this.formMode = 'edit';
    this.selectedClient = client;
    this.clientForm = this.buildClientForm(client);
    this.selectedFormTagIds = this.getClientTags(client).map((tag) => Number(tag.id));
    this.isFormOpen = true;
    this.cdr.detectChanges();
  }

  /**
   * Enregistre le client (création ou mise à jour) et synchronise ses tags.
   */
  saveClient(): void {
    const request = this.clientForm.id
      ? this.clientService.updateClient(this.clientForm.id, this.buildUpdatePayload())
      : this.clientService.createClient(this.buildCreatePayload());

    request.subscribe({
      next: (response: any) => {
        const clientId = this.clientForm.id || this.extractClientId(response);
        const currentTagIds = this.selectedClient ? this.getClientTags(this.selectedClient).map((tag) => Number(tag.id)) : [];

        if (this.clientForm.id) {
          this.clientService.updateRgpdConsent(this.clientForm.id, { consent: !!this.clientForm.rgpd_consent }).subscribe();
        }

        this.syncClientTags(clientId, currentTagIds);
      },
      error: () => undefined,
    });
  }

  /**
   * Bascule l'état d'archivage d'un client (gestion locale via LocalState).
   */
  toggleArchive(client: Client): void {
    this.localStateService.toggleClientArchive(client.user_id);
    this.archivedIds = new Set(this.localStateService.getArchivedClientIds());
    this.applyFilters();
    this.cdr.detectChanges();
  }

  /**
   * Crée un nouveau tag dans la bibliothèque.
   */
  createTag(): void {
    if (!this.newTag.libelle.trim()) {
      return;
    }

    this.tagService.createTag(this.newTag).subscribe({
      next: () => {
        this.newTag = { libelle: '', couleur: '#0f6cbd' };
        this.loadData();
      },
      error: () => undefined,
    });
  }

  /**
   * Supprime un tag s'il n'est assigné à aucun client.
   * @param tagId ID du tag à supprimer.
   */
  deleteTag(tagId: number): void {
    const tag = this.tags.find((item) => item.id === tagId);
    const assignedCount = (tag?.clients || []).length;

    if (assignedCount > 0) {
      this.tagDeleteMessage = `Impossible de supprimer ce tag: il est encore assigne a ${assignedCount} client(s).`;
      this.cdr.detectChanges();
      return;
    }

    this.tagService.deleteTag(tagId).subscribe({
      next: () => {
        this.tagDeleteMessage = '';
        this.selectedFormTagIds = this.selectedFormTagIds.filter((id) => id !== tagId);
        if (this.selectedTagId === String(tagId)) {
          this.selectedTagId = 'all';
        }
        this.loadData();
      },
      error: () => {
        this.tagDeleteMessage = "Suppression impossible pour ce tag.";
        this.cdr.detectChanges();
      },
    });
  }

  /** Alterne l'affichage de la bibliothèque de tags */
  toggleTagLibrary(): void {
    this.isTagLibraryOpen = !this.isTagLibraryOpen;
    this.cdr.detectChanges();
  }

  /** Assigne un tag à un client via l'API */
  assignTag(clientId: number, tagId: string): void {
    if (!tagId) {
      return;
    }

    this.tagService.assignTagToClient(Number(tagId), clientId).subscribe({
      next: () => this.loadData(),
      error: () => undefined,
    });
  }

  /** Retire un tag d'un client via l'API */
  removeTag(clientId: number, tagId: number): void {
    this.tagService.removeTagFromClient(tagId, clientId).subscribe({
      next: () => this.loadData(),
      error: () => undefined,
    });
  }

  /** Récupère les contrats associés à un client spécifique */
  getClientContracts(clientId: number): any[] {
    return this.contracts.filter((contract) => contract.client_id === clientId);
  }

  /** Récupère les 5 derniers événements (séances) d'un client */
  getClientEvents(clientId: number): any[] {
    return this.events
      .filter((event) => (event.bookings || []).some((booking: any) => booking.client_id === clientId))
      .sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime())
      .slice(0, 5);
  }

  /** Récupère les contrats expirant dans moins de 14 jours */
  getExpiringContracts(clientId: number): any[] {
    return this.getClientContracts(clientId).filter((contract) => {
      if (!contract.date_expiration) {
        return false;
      }

      const days = Math.ceil((new Date(contract.date_expiration).getTime() - Date.now()) / 86400000);
      return days >= 0 && days <= 14;
    });
  }

  /** Calcule le nombre total de séances restantes sur tous les packs du client */
  getConsumptionBalance(clientId: number): number {
    return this.getClientContracts(clientId).reduce(
      (sum, contract) => sum + Number(contract.seances_restantes || 0),
      0,
    );
  }

  /** Récupère les tags assignés à un client en filtrant la liste globale des tags */
  getClientTags(client: Client): any[] {
    return this.tags.filter((tag) =>
      (tag.clients || []).some((tagClient: any) => Number(tagClient?.user_id || tagClient?.id) === client.user_id),
    );
  }

  /** Détermine si le formulaire est en mode saisie (création/édition) */
  canEditForm(): boolean {
    return this.formMode !== 'detail';
  }

  /** Détermine si les champs d'identité (nom/prenom/email) sont modifiables */
  canEditIdentityFields(): boolean {
    return this.formMode === 'create';
  }

  /** Bascule la fiche client actuelle de 'detail' vers 'edit' */
  startEditingSelectedClient(): void {
    if (!this.selectedClient) {
      return;
    }

    this.formMode = 'edit';
    this.clientForm = this.buildClientForm(this.selectedClient);
    this.selectedFormTagIds = this.getClientTags(this.selectedClient).map((tag) => Number(tag.id));
    this.cdr.detectChanges();
  }

  /** Retourne les contrats du client actuellement affiché dans le panneau */
  getSelectedClientContracts(): any[] {
    return this.selectedClient ? this.getClientContracts(this.selectedClient.user_id) : [];
  }

  /** Retourne l'historique des séances du client actuellement affiché */
  getSelectedClientEvents(): any[] {
    return this.selectedClient ? this.getClientEvents(this.selectedClient.user_id) : [];
  }

  /** Retourne les tags du client actuellement affiché */
  getSelectedClientTags(): any[] {
    return this.selectedClient ? this.getClientTags(this.selectedClient) : [];
  }

  /** Ajoute ou retire un ID de tag de la liste de sélection temporaire du formulaire */
  toggleFormTag(tagId: number, checked: boolean): void {
    if (checked) {
      if (!this.selectedFormTagIds.includes(tagId)) {
        this.selectedFormTagIds = [...this.selectedFormTagIds, tagId];
      }
      return;
    }

    this.selectedFormTagIds = this.selectedFormTagIds.filter((id) => id !== tagId);
  }

  /** Vérifie si un tag est sélectionné dans le formulaire en cours */
  hasFormTag(tagId: number): boolean {
    return this.selectedFormTagIds.includes(tagId);
  }

  /**
   * Vérifie si un client appartient au coach connecté.
   * Si pas de coachId (admin), voit tout.
   */
  private isMine(client: Client): boolean {
    if (!this.coachId) {
      return true;
    }

    return !client.coach?.id || client.coach.id === this.coachId;
  }

  /** Retourne l'état du consentement RGPD */
  getRgpdState(client: Client): boolean {
    return Boolean((client as any).rgpd_consent);
  }

  /** Initialise un objet client vide pour la création */
  private createEmptyClient(): any {
    return {
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      adresse: '',
      niveau_sportif: 'debutant',
      objectifs: '',
      pathologies: '',
      rgpd_consent: true,
      notes_privees_coach: '',
      coach_id: this.coachId,
    };
  }

  /** Mappe un objet Client vers la structure plate du formulaire */
  private buildClientForm(client: Client): any {
    return {
      id: client.user_id,
      nom: client.user?.nom || '',
      prenom: client.user?.prenom || '',
      email: client.user?.email || '',
      telephone: client.telephone || '',
      adresse: client.adresse || '',
      niveau_sportif: client.niveau_sportif || 'debutant',
      objectifs: client.objectifs || '',
      pathologies: client.pathologies || '',
      rgpd_consent: this.getRgpdState(client),
      notes_privees_coach: (client as any).notes_privees_coach || '',
      coach_id: this.coachId,
    };
  }

  /** Prépare l'objet pour la création de client (Identity + Profile) */
  private buildCreatePayload(): any {
    return {
      nom: this.clientForm.nom,
      prenom: this.clientForm.prenom,
      email: this.clientForm.email,
      telephone: this.clientForm.telephone,
      adresse: this.clientForm.adresse,
      niveau_sportif: this.clientForm.niveau_sportif,
      objectifs: this.clientForm.objectifs,
      pathologies: this.clientForm.pathologies,
      coach_id: this.coachId,
    };
  }

  /** Prépare l'objet pour la mise à jour (Profile uniquement) */
  private buildUpdatePayload(): any {
    return {
      telephone: this.clientForm.telephone,
      adresse: this.clientForm.adresse,
      niveau_sportif: this.clientForm.niveau_sportif,
      objectifs: this.clientForm.objectifs,
      pathologies: this.clientForm.pathologies,
      coach_id: this.coachId,
    };
  }

  /** Tente d'extraire l'ID client d'une réponse API de création */
  private extractClientId(response: any): number {
    return Number(response?.user_id || response?.user?.id || response?.id || 0);
  }

  /**
   * Compare les tags actuels et les tags sélectionnés pour lancer les requêtes
   * d'assignation ou de suppression nécessaires.
   */
  private syncClientTags(clientId: number, currentTagIds: number[]): void {
    if (!clientId) {
      this.formMode = 'detail';
      this.isFormOpen = false;
      this.loadData();
      this.cdr.detectChanges();
      return;
    }

    const tagsToAdd = this.selectedFormTagIds.filter((tagId) => !currentTagIds.includes(tagId));
    const tagsToRemove = currentTagIds.filter((tagId) => !this.selectedFormTagIds.includes(tagId));
    const requests = [
      ...tagsToAdd.map((tagId) => this.tagService.assignTagToClient(tagId, clientId).pipe(catchError(() => of(null)))),
      ...tagsToRemove.map((tagId) => this.tagService.removeTagFromClient(tagId, clientId).pipe(catchError(() => of(null)))),
    ];

    const finalizeSave = () => {
      this.formMode = 'detail';
      this.isFormOpen = false;
      this.loadData();
      this.cdr.detectChanges();
    };

    if (!requests.length) {
      finalizeSave();
      return;
    }

    forkJoin(requests).subscribe({
      next: () => finalizeSave(),
      error: () => finalizeSave(),
    });
  }
}