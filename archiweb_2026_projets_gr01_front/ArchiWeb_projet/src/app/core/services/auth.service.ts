import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

/**
 * Service d'Authentification central de la plateforme.
 * * @description
 * Ce service est le point d'entrée unique pour la gestion des sessions utilisateurs.
 * Il assure la communication avec le module Auth du backend NestJS.
 * * **Responsabilités :**
 * - Transmission sécurisée des identifiants (Login).
 * - Récupération du jeton d'accès (JWT) nécessaire pour toutes les requêtes ultérieures.
 * - (Futur) Gestion de la déconnexion et du rafraîchissement de token.
 */
@Injectable({ providedIn: 'root' })
export class Auth {
  
  /** * Point de terminaison (endpoint) de l'API d'authentification.
   * @private
   * @todo Déplacer cette URL dans `src/environments/environment.ts` pour faciliter le déploiement.
   */
  private apiUrl: string = '/api/auth';

  /**
   * Constructeur du service Auth.
   * * @param {HttpClient} http Client HTTP d'Angular utilisé pour soumettre les formulaires de connexion.
   */
  constructor(private http: HttpClient) {}

  /**
   * Tente d'authentifier un utilisateur auprès du serveur.
   * * @description 
   * Envoie une requête POST vers `/auth/login`. En cas de succès, le serveur renvoie 
   * un objet contenant le JWT. Ce token devra être stocké (localStorage/sessionStorage) 
   * pour authentifier les appels aux services protégés.
   * * *Requête :* `POST http://localhost:3000/api/auth/login`
   * * @param {string} email - L'identifiant (adresse email) de l'utilisateur.
   * @param {string} password - Le mot de passe saisi par l'utilisateur.
   * @returns {Observable<{ access_token: string }>} Un flux contenant le token d'accès JWT.
   */
  login(email: string, password: string): Observable<{ access_token: string }> {
    return this.http.post<{ access_token: string }>(
      `${this.apiUrl}/login`,
      { email, password }
    ).pipe(
      tap(response => {
        if (response && response.access_token) {
          localStorage.setItem('token', response.access_token);
        }
      })
    );
  }
  
  /**
   * Appelle GET /api/auth/profile pour vérifier le token côté serveur.
   */
  getProfile(): Observable<any> {
    return this.http.get(`${this.apiUrl}/profile`);
  }
}

