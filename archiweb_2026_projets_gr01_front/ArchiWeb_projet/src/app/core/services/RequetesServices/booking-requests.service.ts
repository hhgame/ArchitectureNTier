import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant les requêtes liées aux réservations et à la gestion de la liste d'attente.
 * * @description
 * Ce service permet d'interagir avec le module de réservation des séances. 
 * Il communique avec le backend pour :
 * - Inscrire un client à une séance (gestion de la capacité).
 * - Annuler une réservation existante.
 * * **Note métier** : L'annulation côté backend est intelligente ; elle gère automatiquement 
 * la promotion du premier client en "liste d'attente" vers le statut "confirmé" 
 * si une place se libère.
 */
@Injectable({
  providedIn: 'root'
})
export class BookingRequestsService {
  
  /**
   * URL de base pour les points de terminaison liés aux événements et réservations.
   * @private
   */
  private apiUrl = '/api/events';

  /**
   * Constructeur du service BookingRequestsService.
   * * @param {HttpClient} http Client HTTP d'Angular pour effectuer les appels vers l'API REST.
   */
  constructor(private http: HttpClient) {}

  /**
   * Inscrit le client actuellement connecté à une séance spécifique.
   * * @description
   * Envoie une requête POST. Si la séance est complète, le backend placera 
   * automatiquement l'utilisateur en liste d'attente.
   * * @param {number} eventId L'identifiant unique de la séance (événement).
   * @returns {Observable<any>} Un observable contenant la réponse du serveur (détails de la réservation).
   */
  bookSession(eventId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${eventId}/book`, {});
  }

  /**
   * Désinscrit le client d'une séance à laquelle il était inscrit ou en attente.
   * * @description
   * Envoie une requête DELETE. Cette action déclenche la mécanique de mise à jour 
   * de la liste d'attente côté serveur pour libérer la place pour un autre adhérent.
   * * @param {number} eventId L'identifiant unique de la séance à annuler.
   * @returns {Observable<any>} Un observable confirmant la suppression de la réservation.
   */
  cancelBooking(eventId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${eventId}/book`);
  }
}