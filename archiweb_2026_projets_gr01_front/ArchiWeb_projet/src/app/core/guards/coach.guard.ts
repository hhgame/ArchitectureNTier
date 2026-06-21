import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

/**
 * Gardien de navigation spécifique au rôle COACH.
 * * @description
 * Ce garde de sécurité (`Guard`) restreint l'accès aux fonctionnalités de gestion 
 * du coaching (Agenda, Clientèle, Exercices). Il s'assure que seul un utilisateur 
 * avec les privilèges de Coach peut franchir cette étape de navigation.
 * * ### Logique de vérification :
 * 1. **Récupération** : Cherche le jeton JWT dans le `localStorage`.
 * 2. **Analyse du JWT** : Découpe le token pour extraire la partie centrale (Payload).
 * 3. **Validation de Rôle** : 
 * - Vérifie si `role_id` est égal à **2** (ID correspondant au Coach dans la base ArchiWeb).
 * - Vérifie alternativement si le libellé du rôle est 'COACH'.
 * 4. **Sécurité** : En cas de token corrompu ou de rôle insuffisant, l'accès est bloqué.
 * * @param route L'instantané de la route activée.
 * @param state L'état actuel de l'objet Router.
 * @returns {boolean} `true` si l'utilisateur est un coach autorisé, sinon `false`.
 */
export const coachGuard: CanActivateFn = (route, state) => {
  /** Injection du service Router pour la redirection en cas d'échec */
  const router = inject(Router);
  
  /** Récupération du jeton d'accès */
  const token = localStorage.getItem('token');

  if (token) {
    try {
      /** Extraction et décodage du Payload Base64 du JWT */
      const payloadBase64 = token.split('.')[1];
      const decodedToken = JSON.parse(atob(payloadBase64));
      
      /** * Vérification des privilèges Coach.
       * role_id === 2 est la valeur de référence définie dans le script SQL d'initialisation.
       */
      if (decodedToken.role_id === 2 || decodedToken.role === 'COACH') {
        return true;
      }
    } catch (e) {
      /** Journalisation de l'erreur en cas de structure de token invalide */
      console.error('Erreur décodage CoachGuard', e);
    }
  }

  /** * Signalement d'accès non autorisé et redirection vers le portail de connexion.
   */
  console.warn('Accès refusé : Espace Coach réservé.');
  router.navigate(['/login']);
  return false;
};