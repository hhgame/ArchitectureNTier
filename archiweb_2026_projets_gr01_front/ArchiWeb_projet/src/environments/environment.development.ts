/**
 * Configuration de l'environnement de développement.
 * * @description
 * Ce fichier contient les variables de configuration utilisées lorsque l'application
 * est lancée localement (`ng serve`). 
 * * Il permet de définir l'URL de l'API backend pour que les services Angular 
 * sachent où envoyer les requêtes HTTP en mode debug.
 */
export const environment = {
  /** * Indicateur du mode de production. 
   * Fixé à `false` pour activer les outils de débogage Angular.
   */
  production: false,

  /** * URL racine de l'API NestJS locale.
   * @default 'http://localhost:3000'
   */
  apiUrl: 'http://localhost:3000'
};