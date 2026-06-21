import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant la bibliothèque d'Exercices sportifs.
 * * @description
 * Ce service est le point d'entrée pour la gestion du catalogue d'exercices. 
 * Il permet aux administrateurs et aux coachs de :
 * - Consulter l'ensemble des mouvements disponibles (Musculation, Cardio, Yoga, etc.).
 * - Créer de nouvelles fiches d'exercices incluant des descriptions et des supports médias (vidéos/images).
 * - Maintenir à jour les informations techniques des exercices.
 * - Supprimer des exercices obsolètes de la bibliothèque.
 */
@Injectable({ providedIn: 'root' })
export class ExerciseService {
  
  /** * URL de base pour les points de terminaison de l'API des exercices.
   * @private
   * @note L'orthographe utilise 'exercices' avec un 'c' conformément au routing du backend.
   */
  private apiUrl = '/api/exercices'; 

  /**
   * Constructeur du service ExerciseService.
   * * @param {HttpClient} http Client HTTP d'Angular pour communiquer avec le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Crée un nouvel exercice dans la bibliothèque.
   * * @description Requête : `POST /api/exercices`.
   * Permet d'enregistrer un nouvel exercice avec son nom, sa catégorie, sa description 
   * et éventuellement une URL vers un média démonstratif.
   * * @param {any} exerciseData Objet contenant les données de l'exercice à créer.
   * @returns {Observable<any>} Un observable contenant l'exercice créé par le serveur.
   */
  createExercise(exerciseData: any): Observable<any> {
    return this.http.post(this.apiUrl, exerciseData);
  }

  /**
   * Récupère la liste intégrale de tous les exercices du catalogue.
   * * @description Requête : `GET /api/exercices`.
   * @returns {Observable<any[]>} Un observable contenant un tableau de tous les exercices.
   */
  getExercises(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  /**
   * Récupère les informations détaillées d'un exercice spécifique via son identifiant.
   * * @description Requête : `GET /api/exercices/{id}`.
   * * @param {number} id L'identifiant unique de l'exercice.
   * @returns {Observable<any>} Un observable contenant l'objet exercice complet.
   */
  getExerciseById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Met à jour les informations d'un exercice existant.
   * * @description Requête : `PATCH /api/exercices/{id}`.
   * Utilisé pour modifier le nom, la description ou le lien vidéo d'un exercice.
   * * @param {number} id L'identifiant de l'exercice à modifier.
   * @param {any} data Objet contenant les champs partiels à mettre à jour.
   * @returns {Observable<any>} Un observable contenant l'exercice mis à jour.
   */
  updateExercise(id: number, data: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Supprime définitivement un exercice de la bibliothèque.
   * * @description Requête : `DELETE /api/exercices/{id}`.
   * **Attention** : Cette action peut être bloquée si l'exercice est actuellement utilisé dans des programmes actifs.
   * * @param {number} id L'identifiant de l'exercice à supprimer.
   * @returns {Observable<any>} Un observable confirmant la suppression au niveau de l'API.
   */
  deleteExercise(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}