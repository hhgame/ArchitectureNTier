/**
 * Configuration de l'environnement de production.
 * * @description
 * Ce fichier est utilisé lorsque l'application est compilée pour le déploiement réel 
 * (`ng build`). 
 * * Il permet de basculer l'application en mode optimisé et de définir l'URL 
 * finale du serveur de production (bien qu'ici elle pointe encore sur localhost 
 * pour vos tests de build).
 */
export const environment = {
  /** * Indicateur du mode de production. 
   * Positionné sur `true` pour désactiver les logs de debug et optimiser 
   * les performances d'Angular.
   */
  production: true,

  /** * URL racine de l'API NestJS en production.
   * @note Dans un déploiement réel, cette URL devrait être celle de votre serveur distant 
   * (ex: https://api.archiweb-projet.com).
   */
  apiUrl: 'http://localhost:3000'
};