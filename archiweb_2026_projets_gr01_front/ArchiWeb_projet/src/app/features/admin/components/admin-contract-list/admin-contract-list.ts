import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';
import { OfferService } from '../../../../core/services/RequetesServices/offer.service';

/**
 * Composant de gestion des Contrats et des Souscriptions.
 * * @description
 * Ce composant permet à l'administrateur de :
 * - Visualiser l'ensemble des contrats de la plateforme.
 * - Créer de nouvelles ventes (souscriptions) avec typage strict.
 * - Vérifier dynamiquement via l'API si un contrat est déjà facturé.
 * - Déclencher la facturation officielle d'un contrat.
 */
@Component({
  selector: 'app-admin-contract-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-contract-list.html',
  styleUrl: './admin-contract-list.scss'
})
export class AdminContractList implements OnInit {
  
  /** * Liste brute de tous les contrats récupérés depuis l'API.
   * @type {any[]} 
   */
  allContracts: any[] = [];

  /** * Liste des contrats filtrée par la barre de recherche (affichée dans le tableau).
   * @type {any[]} 
   */
  filteredContracts: any[] = [];

  /** * Liste des clients formatée pour le menu déroulant de création de contrat.
   * @type {any[]} 
   */
  clients: any[] = [];

  /** * Liste des offres formatée pour le menu déroulant de création de contrat.
   * @type {any[]} 
   */
  offers: any[] = [];

  /** * Indicateur de chargement principal du tableau.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle la visibilité de la modale de création d'un nouveau contrat.
   * @type {boolean} 
   */
  isCreateModalOpen: boolean = false;

  /** * Contrôle la visibilité de la modale des détails d'un contrat spécifique.
   * @type {boolean} 
   */
  isDetailModalOpen: boolean = false;

  /** * Terme de recherche saisi par l'utilisateur.
   * @type {string} 
   */
  searchTerm: string = '';

  /** * Contient les données détaillées du contrat sélectionné pour l'affichage dans la modale de détails.
   * @type {any | null} 
   */
  selectedContract: any = null;

  /** * Modèle de données stockant les sélections du formulaire pour créer un nouveau contrat.
   * @type {{client_id: number | null, item_id: number | null}} 
   */
  newContractPayload = {
    client_id: null,
    item_id: null
  };

  /**
   * Constructeur du composant AdminContractList.
   * * @param {ContractBillingService} contractService Service gérant les contrats et la facturation.
   * @param {ClientService} clientService Service permettant de récupérer la liste des clients.
   * @param {OfferService} offerService Service permettant de récupérer la liste des offres disponibles.
   * @param {ChangeDetectorRef} cdr Service pour forcer la détection des changements (utile pour l'asynchrone).
   */
  constructor(
    private contractService: ContractBillingService,
    private clientService: ClientService,
    private offerService: OfferService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Déclenche le chargement global de toutes les données nécessaires à la page.
   */
  ngOnInit(): void {
    this.loadAllData();
  }

  /**
   * Charge la liste des contrats, des clients et des offres.
   * Lance ensuite une vérification asynchrone individuelle pour savoir si chaque contrat 
   * a déjà fait l'objet d'une facture.
   */
  loadAllData(): void {
    this.loading = true;
    
    // Récupération des contrats existants
    this.contractService.getContracts().subscribe({
      next: (data) => {
        // 1. Initialisation des contrats avec un état de chargement pour le statut de facturation
        this.allContracts = data.map(c => ({
          ...c,
          clientName: c.client ? `${this.decodeUtf8(c.client.prenom)} ${this.decodeUtf8(c.client.nom)}` : 'Inconnu',
          offerName: c.offer ? this.decodeUtf8(c.offer.name) : 'Offre inconnue',
          isInvoiced: false, 
          statusLoading: true 
        }));
        
        this.filteredContracts = [...this.allContracts];
        this.loading = false;
        this.cdr.detectChanges();

        // 2. Vérification asynchrone auprès de l'API pour chaque contrat
        this.allContracts.forEach(contract => {
          this.contractService.checkInvoiceStatus(contract.id).subscribe({
            next: (res) => {
              contract.isInvoiced = res.isInvoiced;
              contract.statusLoading = false;
              this.cdr.detectChanges();
            },
            error: () => {
              contract.statusLoading = false;
            }
          });
        });
      }
    });

    // Récupération des clients pour le formulaire de création
    this.clientService.getClients().subscribe(res => {
      this.clients = res.map(c => ({
        id: c.user_id,
        fullName: `${this.decodeUtf8(c.user.prenom)} ${this.decodeUtf8(c.user.nom)}`
      }));
    });

    // Récupération des offres pour le formulaire de création
    this.offerService.getAllAdmin().subscribe(res => {
      this.offers = res.map(o => ({
        id: o.id,
        label: `${this.decodeUtf8(o.name)} (${o.price}€)`
      }));
    });
  }

  /**
   * Filtre dynamiquement la liste des contrats affichés en fonction du texte saisi
   * dans la barre de recherche (recherche sur le client, l'offre ou l'ID du contrat).
   */
  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredContracts = this.allContracts.filter(c => 
      c.clientName.toLowerCase().includes(term) || 
      c.offerName.toLowerCase().includes(term) ||
      c.id.toString().includes(term)
    );
  }

  /**
   * Enregistre une nouvelle souscription de contrat vers le backend.
   * Vérifie la complétion des champs et effectue une conversion explicite en Number
   * pour respecter le typage strict attendu par le DTO NestJS.
   */
  createContract(): void {
    if (!this.newContractPayload.client_id || !this.newContractPayload.item_id) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    // CORRECTION : Forcer la conversion en nombre entier pour contourner l'erreur de validation NestJS
    const formattedPayload = {
      client_id: Number(this.newContractPayload.client_id),
      item_id: Number(this.newContractPayload.item_id)
    };

    this.contractService.createContract(formattedPayload).subscribe({
      next: () => {
        alert("Contrat créé avec succès !");
        this.isCreateModalOpen = false;
        
        // Réinitialisation du formulaire pour le prochain usage
        this.newContractPayload = { client_id: null, item_id: null };
        
        this.loadAllData();
      },
      error: (err) => {
        // Affiche directement les messages d'erreur du backend pour aider au débogage
        const errorMessage = Array.isArray(err.error?.message) 
          ? err.error.message.join('\n') 
          : (err.error?.message || "Erreur de création");
        alert("Erreur :\n" + errorMessage);
      }
    });
  }

  /**
   * Déclenche l'appel API pour générer la facture officielle liée à un contrat.
   * Stoppe la propagation de l'événement de clic pour éviter d'ouvrir la ligne du tableau.
   * * @param {Event} event L'événement JavaScript de clic.
   * @param {any} contract L'objet contrat sélectionné pour la facturation.
   */
  triggerBilling(event: Event, contract: any): void {
    event.stopPropagation();

    if (contract.isInvoiced) {
      alert("Ce contrat est déjà facturé !");
      return;
    }

    if (confirm(`Générer la facture définitive pour ${contract.clientName} ?`)) {
      contract.statusLoading = true; 
      
      this.contractService.generateInvoice(contract.id).subscribe({
        next: () => {
          alert("Facture générée avec succès !");
          contract.isInvoiced = true;
          contract.statusLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          alert("Erreur : " + (err.error?.message || "Action impossible"));
          contract.statusLoading = false;
        }
      });
    }
  }

  /**
   * Ouvre la modale de visualisation affichant les détails complets d'un contrat spécifique.
   * * @param {any} contract L'objet contenant les détails du contrat à afficher.
   */
  openDetails(contract: any): void {
    this.selectedContract = contract;
    this.isDetailModalOpen = true;
    this.cdr.detectChanges();
  }

  /**
   * Utilitaire privé pour décoder les chaînes de caractères UTF-8 mal formatées
   * en provenance de la base de données (ex: accents dans les noms/offres).
   * * @private
   * @param {string | undefined} str La chaîne de caractères à décoder.
   * @returns {string} La chaîne décodée correctement, ou la chaîne originale en cas d'erreur.
   */
  private decodeUtf8(str: string | undefined): string {
    if (!str) return '';
    try { 
      return decodeURIComponent(escape(str)); 
    } catch { 
      return str; 
    }
  }
}