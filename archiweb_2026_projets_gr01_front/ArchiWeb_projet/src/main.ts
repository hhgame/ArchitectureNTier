import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/**
 * Point d'entrée principal de l'application (Bootstrap).
 * * @description
 * Ce fichier est responsable du démarrage de l'application Angular côté client. 
 * Contrairement aux versions précédentes d'Angular utilisant des modules (AppModule), 
 * nous utilisons ici l'approche **Standalone** introduite avec Angular 17+.
 * * ### Étapes du Bootstrap :
 * 1. **Initialisation** : Appelle `bootstrapApplication` avec le composant racine `App`.
 * 2. **Configuration** : Injecte `appConfig` qui contient les fournisseurs globaux (Routage, HTTP, Animations).
 * 3. **Rendu** : Monte l'application dans la balise `<app-root>` du fichier `index.html`.
 * 4. **Sécurité** : Capture et affiche les erreurs potentielles de démarrage dans la console.
 * * @example
 * // Pour lancer l'application en développement :
 * // ng serve
 */
bootstrapApplication(App, appConfig)
  /**
   * Gestionnaire d'erreurs global pour le démarrage.
   * Si une dépendance critique manque dans `appConfig`, l'erreur sera logguée ici.
   */
  .catch((err) => console.error(err));