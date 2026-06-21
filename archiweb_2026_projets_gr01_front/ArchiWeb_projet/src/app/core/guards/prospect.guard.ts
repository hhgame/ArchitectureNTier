import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

/**
 * Gardien de navigation spécifique au rôle PROSPECT.
 * * @description
 * Ce garde de sécurité (`Guard`) encadre l'accès aux tunnels de vente, aux formulaires 
 * d'inscription spécifiques et aux pages de découverte pour les futurs clients. 
 * Il s'assure que l'utilisateur possède bien le statut de Prospect avant de poursuivre.
 * * ### Logique de vérification :
 * 1. **Récupération** : Extrait le JWT depuis le `localStorage`.
 * 2. **Traitement** : Décode la partie "Payload" du jeton pour lire les revendications (claims).
 * 3. **Validation de Rôle** : 
 * - Vérifie si `role_id` est égal à **4** (identifiant unique pour les Prospects dans ArchiWeb).
 * - Vérifie alternativement si le champ role contient la chaîne 'PROSPECT'.
 * 4. **Redirection** : En cas d'échec, bloque la navigation et renvoie vers la page de `/login`.
 * * @param route L'instantané de la route qui va être activée.
 * @param state L'état actuel du routeur au moment de la demande.
 * @returns {boolean} `true` si l'utilisateur est un prospect identifié, sinon `false`.
 */
export const prospectGuard: CanActivateFn = (route, state) => {
  /** Injection du service Router pour la redirection forcée */
  const router = inject(Router);
  
  /** Récupération du jeton d'authentification */
  const token = localStorage.getItem('token');

  if (token) {
    try {
      /** Décodage manuel du JWT (partie 2 : payload) sans bibliothèque externe */
      const payloadBase64 = token.split('.')[1];
      const decodedToken = JSON.parse(atob(payloadBase64));
      
      /** * Vérification de l'appartenance au groupe Prospect.
       * role_id === 4 est la valeur de référence stockée en base de données.
       */
      if (decodedToken.role_id === 4 || decodedToken.role === 'PROSPECT') {
        return true;
      }
    } catch (e) {
      /** Gestion d'erreur si le token n'est pas au format JWT valide */
      console.error('Erreur décodage ProspectGuard', e);
    }
  }

  /** Signalement et redirection si l'utilisateur tente de forcer l'URL sans être prospect */
  console.warn('Accès refusé : Réservé aux nouveaux prospects.');
  router.navigate(['/login']);
  return false;
};