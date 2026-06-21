import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Configuration des stratégies de rendu serveur (Angular SSR).
 * * @description
 * Ce fichier définit comment Angular Universal / SSR doit traiter les différentes routes 
 * de l'application lors de la génération côté serveur. 
 * * ### Mode choisi : Prerender
 * L'utilisation de `RenderMode.Prerender` permet de générer les pages HTML statiques 
 * au moment de la compilation (Build). Cela offre :
 * 1. **Performance** : Temps de chargement quasi instantané (LCP optimisé).
 * 2. **SEO** : Indexation parfaite par les robots (Google, Bing).
 * 3. **Vitesse** : Moins de charge de calcul pour le serveur en temps réel.
 * * @example
 * // La route '**' (wildcard) indique que par défaut, 
 * // toutes les routes seront pré-rendues.
 */
export const serverRoutes: ServerRoute[] = [
  {
    /** * Sélecteur de chemin universel.
     * S'applique à toutes les routes de l'application ArchiWeb.
     */
    path: '**', 
    
    /** * Mode de rendu statique.
     * Génère le HTML à l'avance pour éviter le rendu dynamique au runtime.
     */
    renderMode: RenderMode.Prerender
  }
];