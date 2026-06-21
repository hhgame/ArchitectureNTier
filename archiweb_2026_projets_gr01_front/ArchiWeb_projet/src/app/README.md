# Dossier Racine de l'Application (`src/app/`)

Ce dossier contient l'intégralité de la logique métier, du routage et des composants de la plateforme ArchiWeb. Nous utilisons une architecture **LIFT** (Location, Identification, Flat, T-shirt size) pour garder le projet scalable.

## Organisation des Sous-Dossiers

L'application est divisée en deux piliers fondamentaux :

### 1. Le dossier `core/` (Services & Sécurité)
Le dossier `core` contient tout ce qui est instancié **une seule fois** (Singletons) et qui est utilisé de manière globale.
* **Services** : Logique de communication avec l'API NestJS (ex: `AuthService`, `TrackingService`).
* **Guards** : Protections de routes (ex: `AuthGuard` pour empêcher l'accès aux clients non connectés, `RoleGuard` pour les accès Admin/Coach).
* **Interceptors** : Transformateurs de requêtes HTTP (ex: ajout automatique du Token JWT dans les headers).
* **Constants/Utils** : Configurations globales et fonctions utilitaires partagées.

### 2. Le dossier `features/` (Pages & Métier)
Le dossier `features` contient les modules fonctionnels de l'application. Chaque sous-dossier correspond à un domaine métier précis :
* **Pages** : Les composants principaux qui représentent une vue entière (ex: `DashboardPage`, `LoginPage`).
* **Components locaux** : Sous-composants utilisés uniquement au sein d'une feature spécifique.
* **Modèles locaux** : Interfaces TypeScript propres à la feature.

> **Note** : Les fonctionnalités sont chargées en **Lazy-Loading** via le routeur pour optimiser le temps de chargement initial.


## Fichiers de Configuration Racine (`app/`)

À la racine de ce dossier se trouvent les fichiers qui pilotent le comportement global :

### `app.routes.ts`
C'est la **carte routière** de l'application. 
* Il définit quelle URL (`/login`, `/dashboard`, `/admin`) correspond à quel composant.
* C'est ici que l'on applique les `Guards` pour protéger les accès.
* Il gère les redirections par défaut (ex: redirection vers `/login` si l'utilisateur n'est pas authentifié).

### `app.config.ts`
Le fichier de configuration central (remplace `app.module.ts` en mode Standalone).
* Déclare les **Providers** globaux.
* Configure le `HttpClient` avec les intercepteurs.
* Active les animations (`provideAnimations`) et le système de routage (`provideRouter`).

### `app.component.ts` & `app.html`
Le **Composant Racine** (Root Component).
* C'est la première chose affichée à l'écran.
* Le fichier HTML ne contient généralement que le `<router-outlet></router-outlet>`, qui agit comme un conteneur dynamique où les différentes pages (`features`) viennent s'injecter.


## Flux d'exécution type
1. L'utilisateur accède à une URL.
2. **`app.routes.ts`** identifie la route.
3. Un **Guard** dans `core/` vérifie les permissions.
4. Le composant correspondant dans **`features/`** est chargé.
5. Le composant utilise un **Service** de `core/` pour récupérer les données du Backend.

*Dernière mise à jour : Mars 2026 - ArchiWeb Architecture Team*
