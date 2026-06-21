import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/**
 * Gardien de navigation pour l'Authentification Simple.
 * * @description
 * Ce garde de navigation (`Guard`) est la première ligne de défense de l'application. 
 * Il vérifie si un utilisateur est authentifié avant de lui permettre d'accéder à une route.
 * * ### Fonctionnement :
 * 1. **Extraction** : Recherche un jeton de session (`access_token` ou `token`) dans le stockage local.
 * 2. **Validation** : Si un jeton est trouvé, l'accès à la route est autorisé (`true`).
 * 3. **Redirection** : Si aucun jeton n'est présent, l'utilisateur est automatiquement redirigé vers la page de `/login`.
 * * @returns {boolean} `true` si l'utilisateur est connecté, sinon `false` avec redirection.
 */
export const authGuard: CanActivateFn = () => {
  /** Injection du service de routage pour la redirection */
  const router = inject(Router);
  
  /** Vérification de la présence du jeton dans le localStorage */
  const token =
    localStorage.getItem('access_token') || localStorage.getItem('token');

  if (token) {
    /** L'utilisateur possède un ticket d'entrée, on le laisse passer */
    return true;
  }

  /** * Aucun jeton trouvé : l'accès est refusé. 
   * Redirection forcée vers la page de connexion.
   */
  router.navigate(['/login']);
  return false;
};