# Frontend - Plateforme Coach Sportif (ArchiWeb)

Bienvenue sur l'interface utilisateur de la solution **ArchiWeb**. Ce frontend est une application **SPA (Single Page Application)** robuste, développée avec **Angular 17+**, offrant une expérience fluide et réactive pour les coachs, les clients et les administrateurs.

## Technologies & Frameworks
* **Core :** Angular (v17+) avec Signaux (Signals) pour la réactivité.
* **Design :** Tailwind CSS (pour le styling personnalisé) & Angular Material (pour les composants UI).
* **Charts :** Chart.js ou Ngx-charts (pour le suivi du tracking et les stats).
* **Icons :** Lucide Icons ou FontAwesome.
* **API :** Client HTTP Angular avec Intercepteurs pour la gestion des JWT.


## Architecture du Projet

L'application suit une structure **modulaire** et **orientée domaines** pour garantir la maintenabilité :

```text
src/app/
├── core/              # Singleton (Services d'Auth, Intercepteurs, Guards)
├── shared/            # Composants réutilisables, Pipes, Directives
├── features/          # Modules métiers (Lazy-loaded)
│   ├── auth/          # Login, Register
│   ├── dashboard/     # Vue d'ensemble (Coach/Client)
│   ├── planning/      # Calendrier et réservations
│   ├── tracking/      # Graphiques et suivi santé
│   └── billing/       # Factures et abonnements
├── data/              # Modèles (Interfaces) et DTOs
└── assets/            # Images, icônes et styles globaux
```


## Installation et Lancement

1.  **Prérequis :** Node.js (v18+) et Angular CLI installés globalement.
2.  **Installation des dépendances :**
    ```bash
    npm install
    ```
3.  **Configuration :**
    Modifiez le fichier `src/environments/environment.ts` pour pointer vers l'URL de votre API (par défaut `http://localhost:3000/api`).
4.  **Lancement en développement :**
    ```bash
    ng serve
    ```
    L'application sera accessible sur `http://localhost:4200`.


## Flux de Données & État (State Management)

* **Signals :** Utilisation des Signaux Angular pour une gestion fine de la détection de changements.
* **Services :** Chaque module possède un service dédié pour communiquer avec le Backend.
* **Intercepteurs :** Un intercepteur injecte automatiquement le token JWT présent dans le `localStorage` pour chaque requête sortante.


## Guide de Style & UI

### Couleurs de la marque
* **Primaire :** `#10b981` (Emeraude - Énergie et Santé)
* **Secondaire :** `#1f2937` (Gris Foncé - Professionnalisme)
* **Accent :** `#f59e0b` (Ambre - Alertes et Notifications)

### Responsive Design
L'application est entièrement **Mobile-First**. Les coachs peuvent gérer leurs séances directement depuis leur smartphone sur le terrain.


## Conventions de Nommage (Versioning UI)

Pour les mises à jour graphiques et les refontes de composants :

* **V1 (Legacy) :** Composants basés sur les classes (Modules classiques).
* **V2 (Current) :** Composants Standalone et Signaux.
* **V3 (Next) :** Intégration du mode Sombre (Dark Mode) et accessibilité WCAG.

Lors d'une modification de composant majeur, créez une branche : `feature/ui-v2-dashboard`.


## Documentation Frontend

Comme pour le backend, nous utilisons **Compodoc** pour documenter l'architecture frontend.

* **Générer la doc :** `npm run doc:generate`
* **Consulter la doc :** Utilisez les scripts dans `/scripts/open_documentation` à la racine du projet global.


## Tests

* **Unitaires :** `ng test` (Karma/Jasmine) pour valider la logique des services et des pipes.
* **E2E :** Cypress (optionnel) pour les parcours critiques (Paiement, Réservation).


*Dernière mise à jour : Mars 2026 - ArchiWeb UI Team*

