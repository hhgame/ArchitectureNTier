import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Offer } from '../../models/offer.model';

/**
 * Service gérant les requêtes spécifiques aux Produits Physiques et au Stock.
 * * @description
 * Ce service agit comme une extension spécialisée du module des offres. 
 * Il se concentre exclusivement sur les articles matériels (compléments alimentaires, 
 * accessoires de sport, textiles) qui nécessitent un suivi d'inventaire rigoureux.
 * * **Responsabilités clés :**
 * - Filtrage du catalogue pour isoler le matériel physique.
 * - Pilotage manuel des niveaux de stock (inventaire).
 * - Interfaçage avec le module des contrats pour la réalisation des ventes.
 */
@Injectable({
  providedIn: 'root'
})
export class ProductRequestsService {
  
  /** * URL de base pointant vers le contrôleur des offres.
   * @private
   */
  private apiUrl = '/api/offers';

  /**
   * Constructeur du service ProductRequestsService.
   * * @param {HttpClient} http Client Angular pour les échanges de données avec le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Récupère uniquement les offres catégorisées comme "produit_physique".
   * * @description 
   * Envoie une requête GET avec un paramètre de filtrage. 
   * Idéal pour l'affichage de la boutique côté client ou coach.
   * * *Requête :* `GET /api/offers?type=produit_physique`
   * * @returns {Observable<Offer[]>} Un flux contenant le tableau des produits matériels.
   */
  getPhysicalProducts(): Observable<Offer[]> {
    return this.http.get<Offer[]>(`${this.apiUrl}?type=produit_physique`);
  }

  /**
   * Met à jour manuellement la quantité en stock d'un produit.
   * * @description 
   * Effectue une mise à jour partielle (PATCH). Cette méthode est principalement 
   * utilisée par les coachs ou admins lors des inventaires ou des réassorts.
   * * *Requête :* `PATCH /api/offers/{id}`
   * * @param {number} productId L'identifiant unique du produit physique.
   * @param {number} newStockQuantity La nouvelle valeur numérique du stock.
   * @returns {Observable<Offer>} L'offre mise à jour avec son nouveau niveau de stock.
   */
  updateStock(productId: number, newStockQuantity: number): Observable<Offer> {
    return this.http.patch<Offer>(`${this.apiUrl}/${productId}`, {
      stock_quantite: newStockQuantity
    });
  }

  /**
   * Enregistre l'achat d'un produit physique par un adhérent.
   * * @description 
   * Cette méthode crée une passerelle vers le module des Contrats. 
   * **Note technique :** C'est la création du contrat côté serveur qui déclenchera 
   * la décrémentation automatique du stock via un trigger ou une logique de service.
   * * *Requête :* `POST /api/contracts`
   * * @param {number} clientId L'identifiant de l'acheteur.
   * @param {number} productId L'identifiant de l'item acheté.
   * @returns {Observable<any>} La réponse du serveur confirmant la transaction.
   */
  purchaseProduct(clientId: number, productId: number): Observable<any> {
    return this.http.post('/api/contracts', {
      client_id: clientId,
      item_id: productId
    });
  }
}