# Dossier Features (`src/app/features/`)

Ce répertoire est le cœur visuel et interactif de l'application ArchiWeb. Il est organisé selon une architecture **orientée rôles et domaines**, où chaque sous-dossier représente une unité fonctionnelle autonome.

## Architecture "Un Module = Un Rôle"

Nous appliquons une segmentation stricte : **1 Répertoire = 1 Rôle utilisateur (ou 1 Domaine majeur)**. Cela permet d'isoler les responsabilités et de faciliter la maintenance.

### 1. Les Piliers Applicatifs
* **`accueil/`** : Page de lancement (Landing Page) et logique de redirection post-connexion.
* **`auth/`** : Gestion de l'authentification (Connexion / Inscription).
* **`shared/`** : Bibliothèque de composants, pipes et directives partagés entre plusieurs features (ex: boutons, cartes, headers).

### 2. Espaces Dédiés (Par Rôle)
Chaque répertoire correspond à un `role_id` spécifique de la base de données :

| Répertoire | Rôle / ID | Mission principale |
| :--- | :--- | :--- |
| **`admin/`** | ADMIN (1) | Supervision système et gestion des comptes. |
| **`coach/`** | COACH (2) | Gestion du suivi sportif, agenda et exercices. |
| **`client/`** | CLIENT (3) | Consultation du programme et messagerie. |
| **`prospect/`** | PROSPECT (4) | Tunnel d'achat et recherche de coachs/salles. |
| **`responsable/`** | RESPONSABLE (5) | Gestion administrative de la structure physique. |


## Structure Interne d'un Module

Pour garantir une cohérence de développement, chaque module suit (si nécessaire) cette arborescence :

* **`pages/`** : Contient les composants "Smart". Ce sont les vues complètes rattachées à une route (ex: `DashboardPage`). Ils gèrent la récupération des données via les services.
* **`components/`** : Contient les composants "Dumb" ou locaux. Ce sont des morceaux d'interface réutilisables uniquement au sein de ce module (ex: `UserCardComponent` dans le module Admin).
* **`services/`** : (Optionnel) Contient des services de calcul ou de gestion d'état **spécifiques** à ce module, qui ne sont pas utiles au reste de l'application.
* **Styles Globaux du Module** : Chaque module peut posséder sa propre feuille de style (ex: `admin.scss`) à sa racine pour définir des variables ou des thèmes spécifiques à cet espace (couleurs, graphismes dédiés au rôle).


## Design & Styles

* **Styles globaux** : Les styles partagés par toute l'application sont dans `src/styles.scss`.
* **Styles de modules** : Chaque espace (Admin, Coach, Client) dispose de sa propre identité visuelle. Les fichiers de styles à la racine des modules permettent de surcharger le design pour coller à l'univers du rôle concerné.


## Règles de Développement

1.  **Lazy Loading obligatoire** : Toutes les features doivent être importées via `loadComponent` dans `app.routes.ts`.
2.  **Flux de données** : 
    * La **Page** appelle le **Service** (Core ou Local).
    * Le **Service** retourne les données.
    * La **Page** distribue les données aux **Components** via des `@Input()`.
3.  **Promotion vers Shared** : Si un composant créé dans `coach/components/` s'avère utile pour le module `client/`, il doit être déplacé dans `features/shared/`.

*Dernière mise à jour : Mars 2026 - ArchiWeb Architecture Team*