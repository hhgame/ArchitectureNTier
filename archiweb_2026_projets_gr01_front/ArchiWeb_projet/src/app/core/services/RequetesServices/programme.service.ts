import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant la conception et la distribution des Programmes d'entraînement.
 * * @description
 * Ce service permet de piloter le "Workout Builder". Il assure la liaison entre 
 * les exercices du catalogue et les plans d'entraînement personnalisés.
 * * **Fonctionnalités clés :**
 * - Création de programmes complexes (composition multi-exercices).
 * - Gestion de la visibilité (programmes publics ou privés).
 * - Récupération de la composition détaillée (séries, répétitions, ordre).
 */
@Injectable({
  providedIn: 'root'
})
export class ProgrammeService {
  
  /** * URL de base pour les points de terminaison de l'API des programmes.
   * @private
   */
  private apiUrl = '/api/programmes';

  /**
   * Constructeur du service ProgrammeService.
   * * @param {HttpClient} http Client HTTP d'Angular pour communiquer avec le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Crée un nouveau programme d'entraînement incluant sa liste d'exercices.
   * * @description Requête : `POST /api/programmes`.
   * Le payload doit inclure les métadonnées du programme et un tableau d'objets 
   * définissant la structure de l'entraînement (exercice_id, ordre, etc.).
   * * @param {any} programmeData Objet contenant : `{ titre, description, is_public, exercices: [...] }`.
   * @returns {Observable<any>} Un flux contenant le programme créé et ses associations.
   */
  createProgramme(programmeData: any): Observable<any> {
    return this.http.post(this.apiUrl, programmeData);
  }

  /**
   * Récupère la liste des programmes disponibles.
   * * @description Requête : `GET /api/programmes`.
   * Selon les droits du porteur du token, renvoie les programmes du coach ou 
   * l'intégralité du catalogue pour un administrateur.
   * @returns {Observable<any[]>} Un observable contenant un tableau de programmes (sans le détail des exercices).
   */
  getProgrammes(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  /**
   * Récupère le détail complet d'un programme, incluant sa composition technique.
   * * @description Requête : `GET /api/programmes/{id}`.
   * Cette méthode effectue une jointure côté serveur pour renvoyer la liste 
   * des exercices associés avec leurs paramètres (reps, séries, ordre).
   * * @param {number} id L'identifiant unique du programme.
   * @returns {Observable<any>} Un observable contenant l'objet Programme complet.
   */
  getProgrammeById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Supprime définitivement un programme de la bibliothèque.
   * * @description Requête : `DELETE /api/programmes/{id}`.
   * **Note :** Cette opération supprime également les entrées dans la table de 
   * liaison `programme_exercices` (suppression en cascade).
   * * @param {number} id L'identifiant du programme à supprimer.
   * @returns {Observable<any>} Un observable confirmant la suppression.
   */
  deleteProgramme(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /**
   * Modifie un programme existant et/ou sa composition.
   * * @description Requête : `PATCH /api/programmes/{id}`.
   * Permet de mettre à jour le titre, la description ou de redéfinir intégralement 
   * la liste des exercices rattachés.
   * * @param {number} id L'identifiant du programme à modifier.
   * @param {any} data Objet contenant les modifications (partielles ou complètes).
   * @returns {Observable<any>} Un observable contenant le programme mis à jour.
   */
  updateProgramme(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, data);
  }
}