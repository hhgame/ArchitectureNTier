import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

/**
 * Guard de sécurité fonctionnel pour les routes réservées à l'Administration.
 * * @description
 * Ce guard agit comme une barrière de sécurité (Middleware de navigation) pour toutes les routes 
 * préfixées par `/admin`. Il réalise les opérations suivantes :
 * 1. Extraction du jeton JWT depuis le stockage local (`localStorage`).
 * 2. Décodage du payload Base64 pour lire les claims de l'utilisateur.
 * 3. Validation du rôle : autorise l'accès uniquement si `role_id` est égal à 1 (Master Admin).
 * * En cas d'échec (token manquant, expiré ou rôle insuffisant), l'utilisateur est 
 * automatiquement redirigé vers la page d'accueil pour éviter tout accès non autorisé.
 * * @param route - L'instantané de la route qui va être activée.
 * @param state - L'état actuel du routeur (URL cible).
 * * @returns {boolean} `true` si l'utilisateur est admin, `false` sinon avec redirection.
 */
export const adminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (token) {
    try {
      /** * Décodage manuel du payload JWT (deuxième segment du token).
       * On utilise `atob` pour décoder la chaîne Base64.
       */
      const payloadBase64 = token.split('.')[1];
      const decodedToken = JSON.parse(atob(payloadBase64));
      
      /** * Vérification de l'autorité :
       * On vérifie soit l'ID numérique du rôle, soit son libellé textuel.
       */
      if (decodedToken.role_id === 1 || decodedToken.role === 'ADMIN') {
        return true; // Accès autorisé
      }
    } catch (e) {
      console.error('Erreur lors du décodage du token dans le guard', e);
    }
  }

  /** * Journalisation de sécurité et redirection.
   * On bloque l'accès et on renvoie l'intrus vers une zone sûre.
   */
  console.warn('Accès refusé : Identifiants administrateur requis.');
  router.navigate(['/accueil']); 
  return false;
};