import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service gérant l'Identité et l'Administration des comptes utilisateurs.
 * * @description
 * Ce service est le socle de la gestion des utilisateurs au sein de PulseFit.
 * Il permet d'interagir avec les points de terminaison `/api/users` pour :
 * - Lister l'ensemble des comptes (Admin/Responsable).
 * - Créer de nouveaux accès avec des rôles spécifiques.
 * - Mettre à jour les informations de profil (Email, Nom, Prénom, Ville).
 * - Gérer le cycle de vie des comptes (Suppression/Désactivation).
 */
@Injectable({
  providedIn: 'root'
})
export class UserService {
  
  /** * URL de base pour les points de terminaison de l'API Utilisateurs.
   * @private
   */
  private apiUrl = '/api/users';

  /**
   * Constructeur du service UserService.
   * * @param {HttpClient} http Client HTTP d'Angular pour les communications avec le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Récupère la liste intégrale des utilisateurs enregistrés sur la plateforme.
   * * @description Requête : `GET /api/users`.
   * Cette route est généralement protégée et réservée aux administrateurs ou responsables.
   * @returns {Observable<any[]>} Un flux contenant un tableau d'objets utilisateurs (incluant leurs rôles).
   */
  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  /**
   * Récupère les informations détaillées d'un utilisateur spécifique par son identifiant.
   * * @description Requête : `GET /api/users/{id}`.
   * * @param {number} id L'identifiant unique (PK) de l'utilisateur.
   * @returns {Observable<any>} Un observable contenant l'objet utilisateur complet.
   */
  getUserById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crée un nouveau compte utilisateur manuellement.
   * * @description Requête : `POST /api/users`.
   * Permet à l'administration d'injecter de nouveaux profils (Admins, Coachs, Responsables).
   * * @param {any} userData Objet contenant les informations : `{ email, nom, prenom, role_id, password, ... }`.
   * @returns {Observable<any>} Un observable contenant l'utilisateur créé.
   */
  createUser(userData: any): Observable<any> {
    return this.http.post("/api/auth/register", userData);
  }

  /**
   * Met à jour les informations d'un compte utilisateur.
   * * @description Requête : `PATCH /api/users/{id}`.
   * Utilisé pour la modification de l'adresse mail, du nom ou des coordonnées géographiques.
   * * @param {number} id L'identifiant de l'utilisateur à modifier.
   * @param {any} userData Les données de mise à jour (partielles).
   * @returns {Observable<any>} Un observable contenant l'utilisateur mis à jour par le serveur.
   */
  updateUser(id: number, userData: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, userData);
  }

  /**
   * Supprime définitivement un utilisateur de la plateforme.
   * * @description Requête : `DELETE /api/users/{id}`.
   * **Avertissement** : Cette action peut entraîner des suppressions en cascade (profils sportifs, contrats, messages) 
   * selon les contraintes d'intégrité de la base de données.
   * * @param {number} id L'identifiant de l'utilisateur à supprimer.
   * @returns {Observable<any>} Un observable confirmant la suppression.
   */
  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}