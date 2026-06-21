import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant le cycle de vie des Ventes : Contrats (Souscriptions) et Facturation (Billing).
 * * @description
 * Ce service est responsable de la gestion commerciale de la plateforme. 
 * Il permet de transformer les offres du catalogue en engagements contractuels pour les clients 
 * et d'assurer le suivi comptable via la génération et la consultation de factures.
 * * **Pôles d'intervention** :
 * - **Gestion des Contrats** : Création et consultation des abonnements/packs.
 * - **Gestion de la Facturation** : Génération de documents PDF et vérification des statuts de paiement.
 */
@Injectable({ providedIn: 'root' })
export class ContractBillingService {
  
  /** * URL de base pour les opérations liées aux contrats.
   * @private
   */
  private contractUrl = '/api/contracts';

  /** * URL de base pour les opérations liées à la facturation.
   * @private
   */
  private billingUrl = '/api/billing';

  /**
   * Constructeur du service ContractBillingService.
   * * @param {HttpClient} http Client HTTP d'Angular pour les communications avec l'API REST.
   */
  constructor(private http: HttpClient) {}

  // =======================================================
  // SECTION : GESTION DES CONTRATS (SUBSCRIPTIONS)
  // =======================================================

  /**
   * Souscrit un client à une offre spécifique (Création d'un contrat).
   * * @description Requête : `POST /api/contracts`.
   * Cette méthode lie un utilisateur à un item du catalogue (abonnement ou pack).
   * * @param {any} contractData Objet contenant `client_id` et `item_id`.
   * @returns {Observable<any>} Un observable contenant le contrat créé.
   */
  createContract(contractData: any): Observable<any> {
    return this.http.post(this.contractUrl, contractData);
  }

  /**
   * Récupère la liste intégrale de tous les contrats enregistrés sur la plateforme.
   * * @description Requête : `GET /api/contracts`.
   * @returns {Observable<any[]>} Un observable contenant un tableau de tous les contrats.
   */
  getContracts(): Observable<any[]> {
    return this.http.get<any[]>(this.contractUrl);
  }

  /**
   * Récupère les informations détaillées d'un contrat spécifique.
   * * @description Requête : `GET /api/contracts/:id`.
   * @param {number} id L'identifiant unique du contrat.
   * @returns {Observable<any>} Un observable contenant les détails du contrat (dates, prix, offre associée).
   */
  getContractById(id: number): Observable<any> {
    return this.http.get<any>(`${this.contractUrl}/${id}`);
  }

  /**
   * Récupère uniquement les contrats appartenant à un client spécifique.
   * * @description Requête : `GET /api/contracts/client/:clientId`.
   * @param {number} clientId L'identifiant de l'utilisateur (client).
   * @returns {Observable<any[]>} Un observable contenant la liste des contrats de l'adhérent.
   */
  getClientContracts(clientId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.contractUrl}/client/${clientId}`);
  }

  cancelContract(contractId: number): Observable<any> {
    return this.http.patch(`${this.contractUrl}/${contractId}/cancel`, {});
  }

  // =======================================================
  // SECTION : GESTION DE LA FACTURATION (BILLING)
  // =======================================================

  /**
   * Génère une facture officielle (pièce comptable) liée à un contrat spécifique.
   * * @description Requête : `POST /api/billing/generate/:contractId`.
   * Cette action fige les données financières et génère la référence de facture.
   * * @param {number} contractId L'identifiant du contrat à facturer.
   * @returns {Observable<any>} Un observable confirmant la création de la facture.
   */
  generateInvoice(contractId: number): Observable<any> {
    return this.http.post(`${this.billingUrl}/generate/${contractId}`, {});
  }

  /**
   * Récupère l'historique complet des factures émises pour un client.
   * * @description Requête : `GET /api/billing/client/:clientId`.
   * @param {number} clientId L'identifiant du client.
   * @returns {Observable<any[]>} Un observable contenant le listing des factures du client.
   */
  getClientInvoices(clientId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.billingUrl}/client/${clientId}`);
  }

  /**
   * Obtient les détails complets d'une facture par son identifiant unique.
   * * @description Requête : `GET /api/billing/:id`.
   * @param {number} id L'ID de la facture.
   * @returns {Observable<any>} Un observable contenant l'objet facture détaillé (montants HT/TVA, etc.).
   */
  getInvoiceById(id: number): Observable<any> {
    return this.http.get<any>(`${this.billingUrl}/${id}`);
  }

  /**
   * Vérifie auprès du serveur si un contrat a déjà fait l'objet d'une facturation.
   * * @description Requête : `GET /api/billing/check-status/:contractId`.
   * Utile pour bloquer visuellement les boutons de facturation dans l'interface et éviter les doublons.
   * * @param {number} contractId L'identifiant du contrat à vérifier.
   * @returns {Observable<{ isInvoiced: boolean }>} Un observable indiquant le statut de facturation.
   */
  checkInvoiceStatus(contractId: number): Observable<{ isInvoiced: boolean }> {
    return this.http.get<{ isInvoiced: boolean }>(`${this.billingUrl}/check-status/${contractId}`);
  }
}
