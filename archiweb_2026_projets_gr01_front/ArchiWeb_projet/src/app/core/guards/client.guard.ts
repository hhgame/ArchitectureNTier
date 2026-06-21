import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/**
 * Gardien de navigation spécifique au rôle CLIENT.
 * * @description
 * Ce garde de sécurité (`Guard`) restreint l'accès aux routes privées des clients.
 * Contrairement à un simple authGuard, il décode le contenu du jeton JWT pour vérifier 
 * que l'utilisateur possède bien les droits d'accès au niveau "Client".
 * * ### Logique de vérification :
 * 1. **Extraction** : Récupère le JWT dans le `localStorage`.
 * 2. **Décodage** : Extrait la charge utile (Payload) Base64 du token.
 * 3. **Validation de Rôle** : Vérifie si `role_id` est égal à 3 ou si le libellé est 'CLIENT'.
 * 4. **Redirection** : En cas d'échec de rôle ou de token invalide, renvoie vers `/login`.
 * * @returns {boolean} `true` si l'utilisateur est un client valide, sinon `false`.
 */
export const clientGuard: CanActivateFn = () => {
  /** Injection du routeur pour gérer les redirections */
  const router = inject(Router);
  
  /** Récupération du jeton sous ses différentes clés possibles */
  const token =
    localStorage.getItem('access_token') || localStorage.getItem('token');

  if (token) {
    try {
      /** Extraction de la partie centrale du JWT (Payload) */
      const payloadBase64 = token.split('.')[1];
      /** Décodage Base64 vers JSON pour lire les permissions */
      const decodedToken = JSON.parse(atob(payloadBase64));

      /** Vérification stricte du rôle (ID 3 correspondant au rôle Client en BDD) */
      if (decodedToken.role_id === 3 || decodedToken.role === 'CLIENT') {
        return true;
      }
    } catch (error) {
      /** Capture des erreurs si le token est corrompu ou mal formé */
      console.error('Erreur decodage ClientGuard', error);
    }
  }

  /** Redirection de sécurité si les conditions ne sont pas remplies */
  router.navigate(['/login']);
  return false;
};