# Core Module (`src/app/core/`)

Le dossier **Core** est le pilier central de l'application. Il contient toutes les ressources qui doivent être instanciées en **exemplaire unique** (Singletons) et qui fournissent des services critiques à l'ensemble de la plateforme.

> **Règle d'or** : Les éléments du `core` ne sont jamais importés par les modules de `features`. Ils sont configurés une fois au démarrage dans `app.config.ts`.

## Structure du dossier

### `auth/` (Sécurité & Intercepteurs)
Gère la communication sécurisée avec l'API NestJS.
* **`api-base-url.interceptor.ts`** : Préfixe automatiquement toutes les requêtes HTTP avec l'URL de l'environnement (ex: `http://localhost:3000/api`).
* **`auth.interceptor.ts`** : Récupère le Token JWT dans le stockage local et l'injecte dans le header `Authorization` de chaque requête sortante.

### `guards/` (Contrôle d'accès)
Protège les routes de l'application en fonction de l'état d'authentification et du rôle de l'utilisateur :
* **`auth.guard.ts`** : Vérifie simplement si l'utilisateur est connecté.
* **Guards de Rôles** : (`admin.guard`, `coach.guard`, `client.guard`, etc.) Assurent qu'un client ne peut pas accéder au tableau de bord d'un administrateur ou d'un coach.

### `models/` (Contrats de données)
Définit les interfaces TypeScript globales qui reflètent la structure de la base de données (MLD).
* *Exemple* : `offer.model.ts` définit la structure exacte d'une offre pour garantir un typage strict entre le Backend et le Frontend.

### `services/` (Logique métier globale)
Contient les services qui gèrent les appels API et la logique réutilisable :
* **`api.service.ts`** : Service générique pour les requêtes HTTP (GET, POST, PUT, DELETE).
* **`auth.service.ts`** : Gère les flux de connexion, déconnexion, et le stockage des informations de session.
* **`RequetesServices/`** : Services spécialisés par domaine métier pour interagir avec les endpoints spécifiques du backend.


## Pourquoi cette architecture ?

1.  **Maintenance simplifiée** : Si l'URL de l'API change ou si la méthode d'authentification évolue, il suffit de modifier un seul fichier dans le `core`.
2.  **Sécurité renforcée** : Le contrôle d'accès est centralisé dans les `guards`, évitant ainsi les failles de sécurité dans les pages individuelles.
3.  **Performance** : En isolant les services globaux, on évite les duplications d'instances en mémoire.


## Comment ajouter un nouveau Service ?

Lors de la création d'un service global :
1. Générez le service dans `core/services/` : `ng generate service core/services/nom-du-service`.
2. Assurez-vous qu'il possède bien le décorateur `@Injectable({ providedIn: 'root' })`.
3. Documentez ses méthodes avec JSDoc pour une intégration parfaite dans **Compodoc**.

*Dernière mise à jour : Mars 2026 - ArchiWeb Core Team*
