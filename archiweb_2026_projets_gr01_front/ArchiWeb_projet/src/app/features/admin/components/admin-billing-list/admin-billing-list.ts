import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';
import jsPDF from 'jspdf';

/**
 * Composant de consultation de l'historique financier PulseFit.
 * * @description
 * Permet à un administrateur de sélectionner un client spécifique pour consulter 
 * l'intégralité de ses factures, d'afficher les détails d'une pièce comptable précise 
 * et de générer un export PDF officiel de la facture.
 */
@Component({
  selector: 'app-admin-billing-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-billing-list.html',
  styleUrl: './admin-billing-list.scss'
})
export class AdminBillingList implements OnInit {
  
  /** * Liste complète des clients récupérée depuis le backend, utilisée pour la recherche.
   * @type {any[]} 
   */
  clients: any[] = [];

  /** * Liste des factures associées au client actuellement sélectionné.
   * @type {any[]} 
   */
  clientInvoices: any[] = [];

  /** * Contient les données détaillées de la facture sélectionnée pour l'affichage dans la modale.
   * @type {any | null} 
   */
  selectedInvoice: any = null;

  /** * Indicateur d'état de chargement global de la page.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle la visibilité de la modale des détails de la facture.
   * @type {boolean} 
   */
  isInvoiceModalOpen: boolean = false;

  /** * Identifiant unique du client sélectionné dans le menu déroulant.
   * @type {number | null} 
   */
  selectedClientId: number | null = null;

  /** * Terme de recherche saisi par l'utilisateur pour filtrer la liste des clients.
   * @type {string} 
   */
  searchTerm: string = '';

  /**
   * Constructeur du composant AdminBillingList.
   * * @param {ContractBillingService} billingService Service gérant les appels API liés à la facturation.
   * @param {ClientService} clientService Service gérant les appels API liés aux clients.
   * @param {ChangeDetectorRef} cdr Service permettant de forcer la détection des changements d'Angular.
   */
  constructor(
    private billingService: ContractBillingService,
    private clientService: ClientService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation du composant.
   * Déclenche le chargement initial de la liste des clients.
   */
  ngOnInit(): void {
    this.loadClients();
  }

  /**
   * Charge la liste complète des clients depuis l'API pour alimenter la barre de recherche.
   * Applique un décodage UTF-8 sur les noms et prénoms pour éviter les problèmes d'affichage des accents.
   */
  loadClients(): void {
    this.loading = true;
    this.clientService.getClients().subscribe({
      next: (data) => {
        this.clients = data.map(c => ({
          ...c,
          user: {
            ...c.user,
            prenom: this.decodeUtf8(c.user.prenom),
            nom: this.decodeUtf8(c.user.nom)
          }
        }));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });
  }

  /**
   * Getter dynamique qui filtre la liste des clients en fonction du terme de recherche (`searchTerm`).
   * * @returns {any[]} Un tableau de clients filtré par nom ou prénom.
   */
  get filteredClients(): any[] {
    if (!this.searchTerm) return this.clients;
    return this.clients.filter(c => 
      c.user.nom.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
      c.user.prenom.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  /**
   * Récupère l'historique complet des factures pour l'adhérent sélectionné (`selectedClientId`).
   * Met à jour la liste `clientInvoices` affichée dans le tableau.
   */
  loadHistory(): void {
    if (!this.selectedClientId) return;
    this.billingService.getClientInvoices(this.selectedClientId).subscribe(data => {
      this.clientInvoices = Array.isArray(data) ? data : [data];
      this.cdr.detectChanges();
    });
  }

  /**
   * Récupère les détails spécifiques d'une facture via l'API et ouvre la modale de visualisation.
   * * @param {number} invoiceId L'identifiant unique de la facture à consulter.
   */
  viewInvoiceDetails(invoiceId: number): void {
    this.billingService.getInvoiceById(invoiceId).subscribe(data => {
      if (data.contract?.offer) {
        data.contract.offer.name = this.decodeUtf8(data.contract.offer.name);
      }
      this.selectedInvoice = data;
      this.isInvoiceModalOpen = true;
      this.cdr.detectChanges();
    });
  }

  /**
   * Génère et télécharge un document PDF professionnel pour la facture passée en paramètre
   * en utilisant la librairie `jsPDF`.
   * * @param {any} invoice L'objet contenant les données de la facture à exporter.
   */
  downloadInvoicePDF(invoice: any): void {
    const doc = new jsPDF();
    
    // Design du PDF
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('PulseFit - Facture Officielle', 20, 25);

    doc.setTextColor(40, 40, 40);
    doc.setFontSize(10);
    doc.text(`Référence : ${invoice.reference}`, 20, 55);
    doc.text(`Date : ${new Date(invoice.date_emission).toLocaleDateString()}`, 20, 60);

    doc.setFontSize(14);
    doc.text('Détail du règlement', 20, 80);
    doc.setFontSize(11);
    doc.text(`Prestation : ${invoice.contract?.offer?.name || 'Service PulseFit'}`, 20, 95);
    doc.text(`Montant HT : ${invoice.montant_ht}€`, 20, 105);
    doc.text(`TVA (${invoice.montant_tva}€)`, 20, 115);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`TOTAL TTC : ${invoice.montant_ttc}€`, 20, 135);

    doc.save(`Facture_${invoice.reference}.pdf`);
  }

  /**
   * Utilitaire privé pour décoder les chaînes de caractères UTF-8 mal formatées
   * en provenance de la base de données.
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