import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Composant Racine de l'application (Root Component).
 * * @description
 * Ce composant est la "coquille" (Shell) principale de l'interface ArchiWeb. 
 * Étant le composant de premier niveau, il est chargé dès le démarrage de l'application.
 * * ### Fonctionnalités :
 * 1. **Conteneur de Navigation** : Héberge la directive `RouterOutlet` pour l'affichage dynamique des pages.
 * 2. **Modernité** : Utilise l'architecture **Standalone** (pas de module parent).
 * 3. **Réactivité** : Exploite les **Angular Signals** pour une gestion performante et granulaire du changement d'état.
 */
@Component({
  /** Sélecteur utilisé dans le fichier index.html */
  selector: 'app-root',
  /** Indique que le composant gère ses propres dépendances sans AppModule */
  standalone: true,
  /** Importation des modules nécessaires au rendu (Routage ici) */
  imports: [RouterOutlet],
  /** Chemin vers la structure HTML racine */
  templateUrl: './app.html',
  /** Chemin vers les styles SCSS globaux du composant racine */
  styleUrl: './app.scss'
})
export class App {
  /** * Titre de l'application géré via un Signal.
   * * @description
   * L'utilisation de `signal` permet à Angular de mettre à jour le DOM 
   * de manière optimale sans re-vérifier l'intégralité de l'arbre des composants.
   * @protected
   * @readonly
   */
  protected readonly title = signal('ArchiWeb_projet');
}