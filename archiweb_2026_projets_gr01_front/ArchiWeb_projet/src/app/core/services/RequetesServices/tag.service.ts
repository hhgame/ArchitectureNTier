import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant la taxonomie et la segmentation des clients via des Tags.
 * * @description
 * Ce service permet aux coachs et administrateurs de créer un système de labels personnalisés.
 * Ces tags servent à identifier rapidement des profils (ex: "Blessé", "Compétition", "Senior") 
 * et à filtrer la base de données client de manière dynamique.
 * * **Fonctionnalités clés :**
 * - Création de tags avec codes couleurs (HEX).
 * - Assignation et retrait dynamique de tags sur les profils clients (Relation Many-to-Many).
 * - Nettoyage du catalogue de tags.
 */
@Injectable({
  providedIn: 'root'
})
export class TagService {
  
  /** * URL de base pour les points de terminaison de l'API des tags.
   * @private
   */
  private apiUrl = '/api/tags';

  /**
   * Constructeur du service TagService.
   * * @param {HttpClient} http Client HTTP d'Angular pour les communications avec le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Crée un nouveau tag personnalisé.
   * * @description Requête : `POST /api/tags`.
   * Permet de définir un libellé et une couleur associée pour la visualisation dans l'UI.
   * * @param {Object} tagData Données du tag.
   * @param {string} tagData.libelle Nom affiché du tag.
   * @param {string} [tagData.couleur] Code couleur (ex: #FF0000).
   * @param {number} [tagData.coach_id] Identifiant du coach créateur (si non géré par le token).
   * @returns {Observable<any>} Un observable contenant le tag créé.
   */
  createTag(tagData: { libelle: string; couleur?: string; coach_id?: number }): Observable<any> {
    return this.http.post(this.apiUrl, tagData);
  }

  /**
   * Récupère l'intégralité des tags accessibles pour l'utilisateur connecté.
   * * @description Requête : `GET /api/tags`.
   * Le filtrage par coach est généralement appliqué côté serveur via le JWT.
   * @returns {Observable<any[]>} Un observable contenant le tableau des tags disponibles.
   */
  getTags(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  /**
   * Lie un tag spécifique à un profil client.
   * * @description Requête : `POST /api/tags/{tagId}/client/{clientId}`.
   * Crée une relation dans la table de jointure entre le tag et le client.
   * * @param {number} tagId Identifiant du tag à assigner.
   * @param {number} clientId Identifiant du client cible.
   * @returns {Observable<any>} La confirmation de l'assignation.
   */
  assignTagToClient(tagId: number, clientId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${tagId}/client/${clientId}`, {});
  }

  /**
   * Supprime le lien entre un tag et un client.
   * * @description Requête : `DELETE /api/tags/{tagId}/client/{clientId}`.
   * Le tag n'est pas supprimé du catalogue, il est seulement retiré du profil de l'utilisateur.
   * * @param {number} tagId Identifiant du tag.
   * @param {number} clientId Identifiant du client.
   * @returns {Observable<any>} La confirmation du retrait du tag.
   */
  removeTagFromClient(tagId: number, clientId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${tagId}/client/${clientId}`);
  }

  /**
   * Supprime définitivement un tag du catalogue.
   * * @description Requête : `DELETE /api/tags/{tagId}`.
   * **Note importante :** Cette action entraîne généralement la suppression automatique 
   * du tag sur tous les clients qui le possédaient (Suppression en cascade).
   * * @param {number} tagId Identifiant du tag à détruire.
   * @returns {Observable<any>} Un observable confirmant la suppression totale.
   */
  deleteTag(tagId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${tagId}`);
  }
}