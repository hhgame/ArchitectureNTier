import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ClientService, Client } from '../../../../core/services/RequetesServices/client.service';
import { SalleService } from '../../../../core/services/RequetesServices/salle.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant CRM pour le Responsable de Salle.
 * * @description
 * Fournit un tableau de bord de supervision sur les clients appartenant aux structures (salles) gérées par le responsable connecté.
 * Permet de :
 * - Gérer les affectations logistiques (changement de salle ou de coach attitré).
 * - Suivre l'état financier (affichage des contrats actifs et génération des factures).
 * - La création et la modification des données purement sportives/médicales restent bloquées (car réservées aux coachs).
 */
@Component({
  selector: 'app-responsable-client-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './responsable-client-list.html',
  styleUrl: './responsable-client-list.scss'
})
export class ResponsableClientList implements OnInit {
  
  /** * Liste complète des clients affectés aux salles gérées par le responsable connecté. 
   * @type {Client[]}
   */
  clients: Client[] = [];
  
  /** * Liste des salles (structures physiques) sous la responsabilité de l'utilisateur.
   * Utilisée pour les filtres de recherche et les menus déroulants de réassignation.
   * @type {any[]}
   */
  mySalles: any[] = [];
  
  /** * Liste des coachs travaillant au sein des salles du responsable. 
   * Utilisée pour affecter un nouveau coach à un client.
   * @type {any[]}
   */
  myTeam: any[] = [];
  
  /** * Indicateur d'état de chargement principal du tableau de bord. 
   * @type {boolean}
   */
  loading: boolean = true;
  
  /** * Contrôle la visibilité de la modale de supervision avancée (Split View). 
   * @type {boolean}
   */
  isModalOpen: boolean = false;
  
  /** * Terme de recherche dynamique saisi par l'utilisateur (filtrage sur Nom, Prénom, Email). 
   * @type {string}
   */
  searchQuery: string = '';
  
  /** * Filtre actif du menu déroulant pour n'afficher que les clients d'une salle spécifique. 
   * Vaut 'ALL' (Toutes les salles) par défaut.
   * @type {number | 'ALL'}
   */
  selectedFilterSalle: number | 'ALL' = 'ALL';

  /** * Modèle de données contenant les informations du client actuellement sélectionné pour la modale. 
   * @type {any | null}
   */
  currentClient: any = null;
  
  /** * Liste des contrats et abonnements souscrits par le client sélectionné. 
   * @type {any[]}
   */
  clientContracts: any[] = [];
  
  /** * Historique complet des factures officielles émises pour le client sélectionné. 
   * @type {any[]}
   */
  clientInvoices: any[] = [];
  
  /** * Indicateur d'état de chargement spécifiquement dédié à la section financière de la modale (éviter les blocages d'UI). 
   * @type {boolean}
   */
  isLoadingFinances: boolean = false;

  /**
   * Constructeur du composant ResponsableClientList.
   * * @param {ClientService} clientService Service de gestion des clients.
   * @param {SalleService} salleService Service de gestion des salles de sport.
   * @param {UserService} userService Service de gestion globale des utilisateurs.
   * @param {ContractBillingService} billingService Service gérant les données de facturation et de contrats.
   * @param {ChangeDetectorRef} cdr Service Angular permettant de forcer le rafraîchissement de la vue.
   */
  constructor(
    private clientService: ClientService,
    private salleService: SalleService,
    private userService: UserService,
    private billingService: ContractBillingService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Déclenche la récupération synchronisée de toutes les données du tableau de bord.
   */
  ngOnInit(): void {
    this.loadDashboardData();
  }

  /**
   * Charge simultanément les clients du responsable, la liste de ses salles, et son équipe de coachs.
   * Utilise l'opérateur RxJS `forkJoin` pour paralléliser et optimiser les requêtes réseau,
   * puis met fin à l'état de chargement global une fois toutes les données reçues.
   * @returns {void}
   */
  loadDashboardData(): void {
    this.loading = true;
    forkJoin({
      clients: this.clientService.getMyClients(),
      salles: this.salleService.getSalles(),
      team: this.salleService.getMyTeam()
    }).subscribe({
      next: (res) => {
        this.clients = res.clients;
        this.mySalles = res.salles;
        this.myTeam = res.team;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Getter dynamique qui applique un double filtrage sur la liste des clients pour l'affichage dans le tableau.
   * Filtre selon la recherche textuelle (Nom, Prénom, Email) ET le menu déroulant de sélection de salle.
   * * @returns {Client[]} Un tableau contenant uniquement les clients correspondant aux critères actuels.
   */
  get filteredClients(): Client[] {
    return this.clients.filter(c => {
      const matchSearch = 
        c.user?.prenom?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        c.user?.nom?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        c.user?.email?.toLowerCase().includes(this.searchQuery.toLowerCase());
        
      const matchSalle = this.selectedFilterSalle === 'ALL' || c.salle?.id === Number(this.selectedFilterSalle);
      
      return matchSearch && matchSalle;
    });
  }

  /**
   * Initialise les données de supervision et ouvre la modale (Split View) pour un client spécifique.
   * Prépare le modèle `currentClient` avec une conversion explicite (`Number`) des ID pour assurer 
   * le bon fonctionnement des menus `<select>` HTML (binding Angular).
   * * @param {Client} client L'objet client ciblé depuis le tableau.
   * @returns {void}
   */
  openSupervisionModal(client: Client): void {
    this.currentClient = {
      id: client.user_id,
      prenom: client.user?.prenom,
      nom: client.user?.nom,
      email: client.user?.email,
      // On convertit explicitement en Number pour garantir le fonctionnement du Select HTML
      salle_id: client.salle?.id ? Number(client.salle.id) : null,
      coach_id: client.coach?.id ? Number(client.coach.id) : null
    };

    this.isModalOpen = true;
    this.loadFinancials(client.user_id);
  }

  /**
   * Récupère l'historique financier complet (Factures et Contrats) d'un client.
   * Lance ensuite une série de requêtes individuelles pour vérifier si chaque contrat a déjà généré une facture.
   * * @private
   * @param {number} clientId L'identifiant technique du client.
   * @returns {void}
   */
  private loadFinancials(clientId: number): void {
    this.isLoadingFinances = true;
    this.clientContracts = [];
    this.clientInvoices = [];

    this.billingService.getClientInvoices(clientId).subscribe({
      next: (invoices) => {
        this.clientInvoices = invoices;
        
        this.billingService.getClientContracts(clientId).subscribe({
          next: (contracts) => {
            // Initialisation des propriétés locales pour l'affichage (Accordéon + Statut par défaut)
            this.clientContracts = contracts.map(c => ({ 
              ...c, 
              showDetails: false, 
              isInvoiced: false 
            }));

            // Interrogation de l'API pour chaque contrat afin d'obtenir le statut officiel de facturation
            this.clientContracts.forEach(contract => {
              this.billingService.checkInvoiceStatus(contract.id).subscribe({
                next: (status) => {
                  contract.isInvoiced = status.isInvoiced;
                  this.cdr.detectChanges();
                }
              });
            });

            this.isLoadingFinances = false;
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  /**
   * Extrait la facture spécifique associée à un ID de contrat donné.
   * Utilisé dans la modale pour afficher le détail comptable sous un contrat.
   * * @param {number} contractId L'identifiant technique du contrat.
   * @returns {any | undefined} L'objet facture correspondant, ou `undefined` si le contrat n'a pas encore été facturé.
   */
  getInvoiceForContract(contractId: number): any {
    return this.clientInvoices.find(inv => Number(inv.contract_id) === Number(contractId));
  }

  /**
   * Déclenche une requête API pour forcer la génération officielle d'une facture liée à un contrat.
   * Recharge ensuite la section financière pour actualiser immédiatement les statuts à l'écran.
   * * @param {number} contractId L'identifiant technique du contrat à facturer.
   * @returns {void}
   */
  triggerInvoicing(contractId: number): void {
    if (confirm("Générer la facture pour ce contrat ? Cette action est définitive.")) {
      this.billingService.generateInvoice(contractId).subscribe({
        next: () => {
          alert("Facture générée avec succès !");
          this.loadFinancials(this.currentClient.id); // Recharge la vue pour actualiser le statut
        },
        error: (err) => alert("Erreur lors de la facturation : " + err.error?.message)
      });
    }
  }

  /**
   * Sauvegarde les éventuelles modifications d'affectation (changement de Salle ou de Coach) 
   * vers l'API via une requête PATCH, puis recharge les données du tableau de bord.
   * @returns {void}
   */
  saveAssignments(): void {
    const payload = {
      salle_id: this.currentClient.salle_id ? Number(this.currentClient.salle_id) : null,
      coach_id: this.currentClient.coach_id ? Number(this.currentClient.coach_id) : null
    };

    this.clientService.updateClient(this.currentClient.id, payload).subscribe({
      next: () => {
        alert("Affectations mises à jour avec succès.");
        this.isModalOpen = false;
        this.loadDashboardData();
      },
      error: () => alert("Erreur lors de la réassignation.")
    });
  }
}