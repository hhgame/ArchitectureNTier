import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

/**
 * Gardien de navigation spécifique au rôle RESPONSABLE DE SALLE.
 * * @description
 * Ce garde de sécurité (`Guard`) protège les routes liées à la gestion des infrastructures sportives.
 * Il autorise l'accès uniquement aux utilisateurs capables de superviser le personnel (coachs) 
 * et les installations de la salle.
 * * ### Logique de vérification :
 * 1. **Récupération** : Extrait le JWT du stockage local (`localStorage`).
 * 2. **Décodage** : Analyse la partie "Payload" du token pour identifier les permissions.
 * 3. **Validation de Rôle** : 
 * - Vérifie si `role_id` est égal à **5** (valeur assignée aux responsables dans le schéma ArchiWeb).
 * - Vérifie alternativement si le champ rôle contient le libellé 'RESPONSABLE'.
 * 4. **Redirection** : Si le profil ne correspond pas, l'accès est révoqué et l'utilisateur est renvoyé vers `/login`.
 * * @param route L'instantané de la route sollicitée.
 * @param state L'état actuel du routeur Angular.
 * @returns {boolean} `true` si l'utilisateur est un responsable autorisé, sinon `false`.
 */
export const responsableGuard: CanActivateFn = (route, state) => {
  /** Injection dynamique du service Router pour la redirection forcée */
  const router = inject(Router);
  
  /** Récupération du jeton d'accès utilisateur */
  const token = localStorage.getItem('token');

  if (token) {
    try {
      /** Extraction et décodage du Payload du JWT (segment 1 après le header) */
      const payloadBase64 = token.split('.')[1];
      const decodedToken = JSON.parse(atob(payloadBase64));
      
      /** * Vérification des privilèges de gestion de salle.
       * role_id === 5 correspond au rôle 'RESPONSABLE' défini dans le script SQL d'initialisation.
       */
      if (decodedToken.role_id === 5 || decodedToken.role === 'RESPONSABLE') {
        return true;
      }
    } catch (e) {
      /** Journalisation des erreurs techniques liées au format du token */
      console.error('Erreur décodage ResponsableGuard', e);
    }
  }

  /** Journalisation de la tentative d'accès non autorisé et redirection */
  console.warn('Accès refusé : Espace Responsable réservé.');
  router.navigate(['/login']);
  return false;
};