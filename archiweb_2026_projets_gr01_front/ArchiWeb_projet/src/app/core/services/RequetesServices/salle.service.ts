import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant le parc immobilier (Salles) et les affiliations du personnel.
 * * @description
 * Ce service est crucial pour la hiérarchie de l'application. Il permet aux 
 * Administrateurs et aux Responsables de piloter leurs structures physiques.
 * * **Axes principaux :**
 * - **Gestion des Salles** : Création et mise à jour des informations géographiques.
 * - **Gestion de l'Équipe** : Attribution des coachs aux différentes salles (Relation Many-to-Many).
 * - **Supervision** : Récupération de l'effectif global rattaché à un responsable.
 */
@Injectable({
  providedIn: 'root'
})
export class SalleService {
  
  /** * URL de base pour les points de terminaison de l'API des salles.
   * @private
   */
  private apiUrl = '/api/salles';

  /**
   * Constructeur du service SalleService.
   * * @param {HttpClient} http Client HTTP d'Angular pour les échanges avec le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Crée une nouvelle structure physique (Salle) dans le système.
   * * @description Requête : `POST /api/salles`.
   * Généralement utilisé par le Master Admin pour étendre le réseau de salles.
   * * @param {any} salleData Objet contenant les données (nom, adresse, ville, code_postal).
   * @returns {Observable<any>} Un flux contenant la salle créée.
   */
  createSalle(salleData: any): Observable<any> {
    return this.http.post(this.apiUrl, salleData);
  }

  /**
   * Récupère la liste des salles gérées par l'utilisateur connecté (Responsable).
   * * @description Requête : `GET /api/salles`.
   * Le filtrage par ID responsable est géré automatiquement par le backend via le token.
   * @returns {Observable<any[]>} Un observable contenant un tableau des structures gérées.
   */
  getSalles(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  /**
   * Récupère l'ensemble des coachs travaillant dans les structures du responsable.
   * * @description Requête : `GET /api/salles/equipe/coachs`.
   * Permet d'avoir une vue globale de l'effectif sans distinction de salle.
   * @returns {Observable<any[]>} Un observable contenant la liste des coachs de l'équipe.
   */
  getMyTeam(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/equipe/coachs`);
  }

  /**
   * Affecte un coach à une salle spécifique (Affiliation).
   * * @description Requête : `POST /api/salles/{salleId}/coachs/{coachId}`.
   * Cette méthode crée une entrée dans la table de liaison Many-to-Many.
   * * @param {number} salleId Identifiant de la salle cible.
   * @param {number} coachId Identifiant du coach à affecter.
   * @returns {Observable<any>} Confirmation de l'assignation.
   */
  addCoachToSalle(salleId: number, coachId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${salleId}/coachs/${coachId}`, {});
  }

  /**
   * Retire un coach d'une structure spécifique (Désaffiliation).
   * * @description Requête : `DELETE /api/salles/{salleId}/coachs/{coachId}`.
   * Le coach reste dans le système mais n'est plus lié à cette salle précise.
   * * @param {number} salleId Identifiant de la salle concernée.
   * @param {number} coachId Identifiant du coach à retirer.
   * @returns {Observable<any>} Confirmation du retrait de l'équipe.
   */
  removeCoachFromSalle(salleId: number, coachId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${salleId}/coachs/${coachId}`);
  }

  /**
   * Met à jour les informations d'une structure physique.
   * * @description Requête : `PATCH /api/salles/{id}`.
   * Utilisé pour modifier l'adresse, le nom ou le responsable assigné à la salle.
   * * @param {number} id Identifiant de la salle à modifier.
   * @param {any} salleData Données partielles ou complètes de mise à jour.
   * @returns {Observable<any>} Un flux contenant la salle mise à jour.
   */
  updateSalle(id: number, salleData: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, salleData);
  }
}