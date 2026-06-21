import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, of } from 'rxjs';
import { Auth } from '../../../../core/services/auth.service';
import { Offer } from '../../../../core/models/offer.model';
import { Client, ClientService } from '../../../../core/services/RequetesServices/client.service';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { OfferService } from '../../../../core/services/RequetesServices/offer.service';

/**
 * Composant de gestion de la facturation et du catalogue pour les Coachs.
 * * @description
 * Ce composant centralise toute la dimension commerciale de l'espace Coach :
 * 1. **Catalogue** : Création, modification et suppression des offres (Packs, Abonnements).
 * 2. **Contrats** : Suivi des ventes et création manuelle de contrats pour les clients.
 * 3. **Facturation** : Génération de factures et export comptable au format CSV.
 * 4. **Statistiques** : Calcul du revenu (semaine, mois, an) et du panier moyen.
 * * ### Architecture :
 * Le composant utilise un système d'onglets (`activeSection`) pour naviguer entre la vue d'ensemble, 
 * le catalogue, la liste des contrats et la zone de facturation.
 */
@Component({
  selector: 'app-coach-billing',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './coach-billing.html',
  styleUrls: ['./coach-billing.scss'],
})
export class CoachBilling implements OnInit {
  /** Identifiant du coach connecté extrait du profil */
  coachId: number | null = null;
  /** Section actuellement affichée dans l'interface */
  activeSection: 'overview' | 'catalogue' | 'contracts' | 'billing' = 'overview';
  /** État d'ouverture de la modale de création/édition d'offre */
  isOfferModalOpen = false;
  /** Liste des offres filtrées appartenant au coach */
  offers: Offer[] = [];
  /** Liste des clients rattachés au coach */
  clients: Client[] = [];
  /** Liste des contrats (ventes) réalisés */
  contracts: any[] = [];
  /** Terme de recherche pour filtrer les contrats par nom de client ou d'offre */
  contractSearchTerm = '';
  /** Filtre de statut pour la liste des contrats */
  contractStatusFilter = 'all';
  /** ID du client sélectionné pour la consultation des factures */
  selectedClientId = 0;
  /** Liste des factures du client sélectionné */
  selectedClientInvoices: any[] = [];

  /** Modèle de données pour le formulaire d'offre */
  offerForm: Partial<Offer> = this.createOfferForm();
  /** Modèle de données pour la création d'un contrat */
  contractForm = { client_id: 0, item_id: 0 };

  constructor(
    private authService: Auth,
    private offerService: OfferService,
    private clientService: ClientService,
    private contractBillingService: ContractBillingService,
    private cdr: ChangeDetectorRef,
  ) {}

  /**
   * Initialisation du composant.
   * Récupère le profil pour identifier le coach et charge les données associées.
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
   * Charge l'ensemble des données nécessaires (Offres, Clients, Contrats) via un forkJoin.
   * Filtre les données pour ne montrer que celles liées au coach connecté.
   */
  loadData(): void {
    forkJoin({
      offers: this.offerService.getAllAdmin().pipe(catchError(() => of([]))),
      clients: this.clientService.getClients().pipe(catchError(() => of([]))),
      contracts: this.contractBillingService.getContracts().pipe(catchError(() => of([]))),
    }).subscribe((data: any) => {
      // Filtrage des offres appartenant au coach ou globales
      this.offers = (data.offers || []).filter((offer: Offer) => !this.coachId || !offer.coach_id || offer.coach_id === this.coachId);
      // Filtrage des clients rattachés
      this.clients = (data.clients || []).filter((client: Client) => !this.coachId || client.coach?.id === this.coachId || !client.coach?.id);
      // Filtrage des contrats liés aux clients du coach
      this.contracts = (data.contracts || []).filter((contract: any) =>
        this.clients.some((client) => client.user_id === contract.client_id),
      );
      
      if (this.selectedClientId) {
        this.onInvoiceClientChange(this.selectedClientId);
      }
      this.cdr.detectChanges();
    });
  }

  /**
   * Enregistre une nouvelle offre ou met à jour une offre existante.
   */
  saveOffer(): void {
    const request = this.offerForm.id
      ? this.offerService.update(this.offerForm.id, this.buildOfferPayload())
      : this.offerService.create(this.buildOfferPayload());

    request.subscribe({
      next: () => {
        this.offerForm = this.createOfferForm();
        this.isOfferModalOpen = false;
        this.loadData();
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });
  }

  /**
   * Prépare la modale pour l'édition d'une offre existante.
   * @param offer L'offre à modifier.
   */
  editOffer(offer: Offer): void {
    this.offerForm = { ...offer };
    this.isOfferModalOpen = true;
    this.cdr.detectChanges();
  }

  /**
   * Supprime une offre du catalogue après appel au service.
   * @param id Identifiant de l'offre.
   */
  deleteOffer(id: number): void {
    this.offerService.delete(id).subscribe({
      next: () => {
        this.loadData();
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });
  }

  /**
   * Crée manuellement un contrat pour un client (Vente assistée).
   */
  createContract(): void {
    if (!this.contractForm.client_id || !this.contractForm.item_id) {
      return;
    }

    const clientId = this.contractForm.client_id;

    this.contractBillingService.createContract(this.contractForm).subscribe({
      next: () => {
        this.loadData();
        this.contractForm = { client_id: 0, item_id: 0 };
        this.focusInvoicesForClient(clientId);
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });
  }

  /**
   * Annule un contrat existant (changement de statut).
   * @param contractId Identifiant du contrat.
   */
  cancelContract(contractId: number): void {
    const confirmed = window.confirm('Annuler ce contrat ? Cette action mettra son statut en annule.');
    if (!confirmed) {
      return;
    }

    this.contractBillingService.cancelContract(contractId).subscribe({
      next: () => {
        this.loadData();
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });
  }

  /**
   * Génère une facture PDF/système pour un contrat donné.
   * @param contractId ID du contrat.
   * @param clientId ID du client (pour recharger la liste des factures).
   */
  generateInvoice(contractId: number, clientId: number): void {
    this.contractBillingService.generateInvoice(contractId).subscribe({
      next: () => {
        this.loadInvoices(clientId);
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });
  }

  /**
   * Charge la liste des factures pour un client spécifique.
   * @param clientId Identifiant du client.
   */
  loadInvoices(clientId: number): void {
    this.selectedClientId = clientId;
    this.cdr.detectChanges();
    this.contractBillingService.getClientInvoices(clientId).subscribe({
      next: (invoices) => {
        this.selectedClientInvoices = invoices || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.selectedClientInvoices = [];
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Gère le changement de client dans l'onglet de facturation.
   */
  onInvoiceClientChange(clientId: number | string): void {
    const normalizedClientId = Number(clientId || 0);
    this.selectedClientId = normalizedClientId;
    this.selectedClientInvoices = [];
    this.cdr.detectChanges();

    if (!normalizedClientId) {
      return;
    }

    this.loadInvoices(normalizedClientId);
  }

  /**
   * Exporte la liste des factures affichées au format CSV.
   * @description Génère un fichier 'export-comptable.csv' téléchargeable.
   */
  exportAccounting(): void {
    if (!this.selectedClientInvoices.length) {
      return;
    }

    const rows = ['reference;date;client;montant_ht;montant_tva;montant_ttc;statut'];

    this.selectedClientInvoices.forEach((invoice) => {
      rows.push(
        [
          invoice.reference,
          invoice.date_emission,
          `${invoice.client?.prenom || ''} ${invoice.client?.nom || ''}`.trim(),
          invoice.montant_ht,
          invoice.montant_tva,
          invoice.montant_ttc,
          invoice.statut,
        ].join(';'),
      );
    });

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'export-comptable.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Calcule le revenu total pour une période donnée.
   * @param range 'week' (7 jours), 'month' (30 jours) ou 'year' (365 jours).
   */
  getRevenue(range: 'week' | 'month' | 'year'): number {
    return this.getRevenueContracts(range).reduce((sum, contract) => sum + Number(contract.offer?.price || 0), 0);
  }

  /**
   * Calcule le panier moyen sur le dernier mois.
   */
  getAverageBasket(): number {
    const monthlyContracts = this.getRevenueContracts('month');
    return monthlyContracts.length ? this.getRevenue('month') / monthlyContracts.length : 0;
  }

  /** Ouvre la modale pour créer une nouvelle offre. */
  openCreateOffer(): void {
    this.offerForm = this.createOfferForm();
    this.isOfferModalOpen = true;
    this.cdr.detectChanges();
  }

  /** Ferme la modale de l'offre. */
  closeOfferModal(): void {
    this.isOfferModalOpen = false;
    this.offerForm = this.createOfferForm();
    this.cdr.detectChanges();
  }

  /** Définit la section active de la page. */
  setSection(section: 'overview' | 'catalogue' | 'contracts' | 'billing'): void {
    this.activeSection = section;
    this.cdr.detectChanges();
  }

  /** Traduit les types d'items technique en libellés lisibles. */
  getOfferTypeLabel(type: Offer['type_item']): string {
    const labels: Record<Offer['type_item'], string> = {
      pack_seance: 'Pack seances',
      abonnement: 'Abonnement',
      programme_digital: 'Programme digital',
      produit_physique: 'Produit physique',
    };
    return labels[type] || type;
  }

  /** Retourne une information clé selon le type d'offre (nb séances, durée, statut). */
  getOfferMeta(offer: Offer): string {
    if (offer.type_item === 'pack_seance') return `${offer.session_count || 0} seance(s)`;
    if (offer.type_item === 'abonnement') return `${offer.duree_jours || 0} jour(s)`;
    return offer.is_active ? 'Actif' : 'Inactif';
  }

  /** Vérifie si un contrat est de type abonnement. */
  isSubscriptionContract(contract: any): boolean {
    return contract?.offer?.type_item === 'abonnement';
  }

  /** Calcule le prix TTC d'une offre. */
  getOfferTtc(offer: Partial<Offer>): number {
    const price = Number(offer.price || 0);
    const tva = Number(offer.taux_tva || 0);
    return price + (price * tva) / 100;
  }

  /** Retourne le nombre de contrats par statut. */
  getContractCountByStatus(status: string): number {
    return this.contracts.filter((contract) => contract.statut === status).length;
  }

  /** Retourne le nombre de contrats arrivant à échéance sous 14 jours. */
  getExpiringContractsCount(): number {
    const now = Date.now();
    return this.contracts.filter((contract) => {
      if (!contract.date_expiration) return false;
      const end = new Date(contract.date_expiration).getTime();
      const days = Math.ceil((end - now) / 86400000);
      return days >= 0 && days <= 14;
    }).length;
  }

  /** Somme TTC des factures non annulées pour le client sélectionné. */
  getSelectedInvoicesTotal(): number {
    return this.selectedClientInvoices
      .filter((invoice) => invoice.statut !== 'annulee')
      .reduce((sum, invoice) => sum + Number(invoice.montant_ttc || 0), 0);
  }

  /** Applique les filtres de recherche et de statut sur la liste des contrats. */
  getFilteredContracts(): any[] {
    const term = this.contractSearchTerm.toLowerCase().trim();
    return this.contracts.filter((contract) => {
      const fullName = `${contract.client?.prenom || ''} ${contract.client?.nom || ''}`.toLowerCase();
      const offerName = `${contract.offer?.name || ''}`.toLowerCase();
      const matchesSearch = !term || fullName.includes(term) || offerName.includes(term);
      const matchesStatus =
        this.contractStatusFilter === 'all' ||
        (this.contractStatusFilter === 'inactive' && ['epuise', 'expire'].includes(contract.statut)) ||
        contract.statut === this.contractStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  /** Détermine si on doit afficher le compteur de séances restantes. */
  shouldShowRemainingSessions(contract: any): boolean {
    return contract?.statut === 'actif' && !this.isSubscriptionContract(contract);
  }

  /** Bascule sur l'onglet Facturation et charge les données d'un client spécifique. */
  focusInvoicesForClient(clientId: number): void {
    this.activeSection = 'billing';
    this.cdr.detectChanges();
    this.loadInvoices(clientId);
  }

  /** Filtre les contrats réalisés sur une période temporelle. @private */
  private getRevenueContracts(range: 'week' | 'month' | 'year'): any[] {
    const now = new Date();
    const threshold = new Date(now);
    if (range === 'week') threshold.setDate(now.getDate() - 7);
    else if (range === 'month') threshold.setMonth(now.getMonth() - 1);
    else threshold.setFullYear(now.getFullYear() - 1);

    return this.contracts.filter((contract) => {
      const purchaseDate = new Date(contract.date_achat).getTime();
      return purchaseDate >= threshold.getTime() && contract.statut !== 'annule';
    });
  }

  /** Initialise un objet d'offre vide. @private */
  private createOfferForm(): Partial<Offer> {
    return {
      name: '',
      description: '',
      type_item: 'pack_seance',
      price: 0,
      taux_tva: 20,
      session_count: 0,
      duree_jours: 0,
      is_active: true,
    };
  }

  /** Construit le payload propre pour l'API. @private */
  private buildOfferPayload(): Partial<Offer> {
    return {
      name: this.offerForm.name || '',
      description: this.offerForm.description || '',
      type_item: this.offerForm.type_item || 'pack_seance',
      price: Number(this.offerForm.price || 0),
      taux_tva: Number(this.offerForm.taux_tva || 20),
      session_count: Number(this.offerForm.session_count || 0),
      duree_jours: Number(this.offerForm.duree_jours || 0),
      is_active: this.offerForm.is_active ?? true,
    };
  }
}