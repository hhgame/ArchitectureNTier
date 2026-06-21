import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withEnabledBlockingInitialNavigation,
  withPreloading,
} from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { apiBaseUrlInterceptor } from './core/auth/api-base-url.interceptor';
import { authInterceptor } from './core/auth/auth.interceptor';

/**
 * Configuration globale de l'application (Standalone Architecture).
 * * @description
 * Ce fichier remplace le traditionnel `AppModule`. Il centralise tous les **Providers** * globaux nécessaires au bon fonctionnement de l'application ArchiWeb.
 * * ### Fonctionnalités configurées :
 * 1. **Gestion d'erreurs** : Capture les erreurs globales du navigateur.
 * 2. **Routage Avancé** : 
 * - Utilise les routes définies dans `app.routes.ts`.
 * - `withPreloading` : Charge les modules en arrière-plan pour une navigation instantanée.
 * - `withEnabledBlockingInitialNavigation` : Évite les flashs visuels lors du premier rendu.
 * 3. **Client HTTP & Sécurité** :
 * - Configuration du `HttpClient` pour les échanges avec le backend NestJS.
 * - Injection de `apiBaseUrlInterceptor` : Gère automatiquement l'URL de base (localhost vs prod).
 * - Injection de `authInterceptor` : Ajoute le Token JWT à chaque requête sécurisée.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    /**
     * Listener global pour intercepter et traiter les erreurs d'exécution côté client.
     */
    provideBrowserGlobalErrorListeners(),

    /**
     * Configuration du routeur Angular.
     * @see {@link routes} pour le détail des chemins.
     */
    provideRouter(
      routes,
      /** Bloque la navigation initiale jusqu'à ce que les guards soient résolus */
      withEnabledBlockingInitialNavigation(),
      /** Charge tous les modules lazy-loaded en tâche de fond après le démarrage */
      withPreloading(PreloadAllModules)
    ),

    /**
     * Fournisseur pour les requêtes HTTP.
     * @description
     * L'ordre des intercepteurs est important :
     * 1. `apiBaseUrlInterceptor` définit l'adresse du serveur.
     * 2. `authInterceptor` signe la requête avec le token de session.
     */
    provideHttpClient(
      withInterceptors([
        apiBaseUrlInterceptor, 
        authInterceptor
      ])
    )
  ]
};