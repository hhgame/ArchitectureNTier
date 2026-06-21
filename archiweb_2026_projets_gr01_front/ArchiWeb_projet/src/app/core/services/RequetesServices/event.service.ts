import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant l'Agenda et les Séances (Events) de la plateforme.
 * * @description
 * Ce service centralise toutes les opérations liées à la planification sportive.
 * Il permet aux administrateurs et coachs de :
 * - Gérer le catalogue des séances (Individuelles, Collectives, Indisponibilités).
 * - Consulter le planning global avec des filtres dynamiques.
 * - Piloter les listes de participants (Inscriptions et désinscriptions).
 * * Il distingue les inscriptions standards des inscriptions administratives forcées.
 */
@Injectable({ providedIn: 'root' })
export class EventService {
  
  /** * URL de base pour les points de terminaison de l'API des événements.
   * @private
   */
  private apiUrl = '/api/events';

  /**
   * Constructeur du service EventService.
   * * @param {HttpClient} http Client HTTP d'Angular pour effectuer les appels vers le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Crée une nouvelle séance dans l'agenda.
   * * @description Requête : `POST /api/events`.
   * Permet d'ajouter une séance collective, un coaching individuel ou un bloc d'indisponibilité.
   * * @param {any} eventData Objet contenant les détails de la séance (titre, horaires, coach_id, max_participants, etc.).
   * @returns {Observable<any>} Un observable contenant l'événement créé.
   */
  createEvent(eventData: any): Observable<any> {
    return this.http.post(this.apiUrl, eventData);
  }

  /**
   * Récupère la liste des événements planifiés.
   * * @description Requête : `GET /api/events`.
   * Supporte le filtrage optionnel (ex: par date, par coach ou par salle).
   * * @param {any} [filters] (Optionnel) Critères de recherche à passer en paramètres de requête.
   * @returns {Observable<any[]>} Un observable contenant un tableau d'événements.
   */
  getEvents(filters?: any): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl, { params: filters });
  }

  /**
   * Récupère le détail complet d'une séance spécifique.
   * * @description Requête : `GET /api/events/{id}`.
   * Inclut généralement les relations comme le coach assigné et la liste des réservations.
   * * @param {number} id L'identifiant unique de la séance.
   * @returns {Observable<any>} Un observable contenant l'objet Event détaillé.
   */
  getEventById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Modifie une séance existante dans l'agenda.
   * * @description Requête : `PATCH /api/events/{id}`.
   * Utilisé pour ajuster les horaires, changer de lieu ou modifier la capacité maximale.
   * * @param {number} id L'identifiant de la séance à modifier.
   * @param {any} eventData Les nouvelles données à appliquer (partielles ou complètes).
   * @returns {Observable<any>} Un observable contenant l'événement mis à jour.
   */
  updateEvent(id: number, eventData: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, eventData);
  }

  /**
   * Supprime définitivement une séance de l'agenda.
   * * @description Requête : `DELETE /api/events/{id}`.
   * **Note** : Selon la configuration SQL, cela peut entraîner une suppression en cascade des réservations.
   * * @param {number} id L'identifiant de la séance à supprimer.
   * @returns {Observable<any>} Un observable confirmant la suppression.
   */
  deleteEvent(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /**
   * Inscrit un client à une séance (Route standard).
   * * @description Requête : `POST /api/events/{eventId}/book`.
   * * @param {number} eventId L'identifiant de la séance.
   * @param {number} clientId L'identifiant de l'utilisateur (client).
   * @returns {Observable<any>} Résultat de la réservation.
   */
  addBooking(eventId: number, clientId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${eventId}/book`, { client_id: clientId });
  }

  /**
   * Retire un participant d'une séance.
   * * @description Requête : `DELETE /api/events/{eventId}/book/{bookingId}`.
   * * @param {number} eventId L'identifiant de la séance.
   * @param {number} bookingId L'identifiant de la réservation à supprimer.
   * @returns {Observable<void>}
   */
  removeBooking(eventId: number, bookingId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${eventId}/book/${bookingId}`); 
  }

  /**
   * Inscrit un client à une séance avec des droits privilégiés (Admin/Coach).
   * * @description Requête : `POST /api/events/{eventId}/book-admin`.
   * Cette route permet d'outrepasser certaines contraintes standards (comme les délais d'annulation ou les quotas).
   * * @param {number} eventId L'identifiant de la séance.
   * @param {number} clientId L'identifiant du client à inscrire.
   * @returns {Observable<any>} Résultat de l'inscription administrative.
   */
  addBookingAdmin(eventId: number, clientId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${eventId}/book-admin`, { client_id: clientId });
  }

  promoteWaitingBooking(eventId: number, bookingId: number): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/${eventId}/book/${bookingId}/promote`, {});
  }
}
