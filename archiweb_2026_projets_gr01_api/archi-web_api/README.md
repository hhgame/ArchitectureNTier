# 🏋️‍♂️ PulseFit API - Backend (ArchiWeb 2026)

Bienvenue dans le dépôt du backend de **PulseFit**, la plateforme de gestion pour coachs sportifs. 
Cette API RESTful est construite avec **NestJS** et gère la logique métier, la sécurité, et l'accès aux données pour l'ensemble des applications clientes (Admins, Coachs, Clients, Responsables).

## Stack Technique

* **Framework :** NestJS (Node.js / TypeScript)
* **ORM :** TypeORM
* **Base de données :** MySQL (conteneurisée via Docker)
* **Migrations :** Flyway (gestion stricte des versions de la base de données)
* **Authentification :** JWT (JSON Web Tokens) & Bcrypt
* **Documentation :** Swagger / OpenAPI


## Prérequis

Avant de commencer, assurez-vous d'avoir installé les outils suivants sur votre machine :
* [Node.js](https://nodejs.org/) (v18 ou supérieur)
* [Docker Desktop](https://www.docker.com/products/docker-desktop) (actif et en cours d'exécution)
* [Git](https://git-scm.com/)


## Installation & Démarrage rapide

### 1. Installation des dépendances
Placez-vous dans le dossier de l'API et installez les paquets npm :
```bash
npm install
```

### 2. Configuration de l'environnement
Créez un fichier `.env` à la racine du projet (au même niveau que `package.json`) en vous basant sur le fichier `.env.example` (s'il existe), ou ajoutez les variables suivantes :
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=archiweb_db
JWT_SECRET=votre_cle_secrete_tres_longue
FRONT_PORT_EXTERNAL=4200
```

### 3. Lancement de l'API
Pour lancer le serveur en mode développement (rechargement automatique à chaque modification) :
```bash
npm run start:dev
```
L'API sera accessible sur `http://localhost:3000`.


## Gestion de la Base de Données (Docker & Flyway)

Afin d'assurer une traçabilité parfaite des évolutions de la base de données (pour l'équipe de développement comme pour la production), nous utilisons **Flyway**.

L'infrastructure complète de la base de données est gérée via un dossier externe dédié aux scripts.

### Outils à disposition (Dossier `scripts/`) :

* **`update_database`** : Exécute `docker-compose up db-updater`. Flyway lit le dossier `sql/` et applique les fichiers `V1__...`, `V2__...` séquentiellement pour mettre à jour la structure de la base sans perte de données.
* **`backup_database`** : Lance une sauvegarde manuelle de la base de données en direct.
* **`initDonneesTest`** : Injecte une migration `V3` contenant un **jeu de données de test complet** (Salles, Plannings, Réservations, Messages). *Idéal pour les tests et l'évaluation du projet.*
* **`init_newBdD` (DANGER)** : Procède à un `docker-compose down -v` pour détruire les volumes existants et recréer une base de données totalement vierge (auto-destruction du script après usage par mesure de sécurité).


## Sécurité & Gestion des Rôles

L'API est hautement sécurisée. Chaque route sensible est protégée par un `JwtAuthGuard` et un système de contrôle d'accès basé sur les rôles (`RolesGuard`).

Les mots de passe en base de données sont systématiquement hachés via **Bcrypt**.

### Les 5 Rôles du système :
1. **ADMIN (`role_id: 1`)** : Accès total au système, gestion des utilisateurs, des configurations globales.
2. **COACH (`role_id: 2`)** : Gestion de son propre planning, de ses offres, et de ses clients.
3. **CLIENT (`role_id: 3`)** : Accès à son planning, réservation de séances, souscription aux contrats et messagerie.
4. **PROSPECT (`role_id: 4`)** : Compte limité en attente d'inscription officielle (pas de contrat actif).
5. **RESPONSABLE (`role_id: 5`)** : Gestionnaire de salle(s). Vue globale sur les plannings et coachs de ses propres salles.

> **Données de test :** Si vous avez utilisé le script d'injection des données de test, tous les comptes par défaut utilisent le mot de passe : `123456`.


## Documentation API (Swagger)

L'API est entièrement documentée via Swagger. Une fois l'API lancée, vous pouvez explorer toutes les routes, voir les schémas de données (DTOs) et tester les requêtes directement depuis votre navigateur.

**Accéder à Swagger UI :** `http://localhost:3000/api/docs` *(ou le chemin configuré dans le `main.ts`)*

*Note : Pour tester les routes sécurisées depuis Swagger, générez d'abord un token via la route `POST /auth/login`, puis utilisez le bouton "Authorize" en haut à droite en collant le token reçu.*


## Architecture des Modules Principaux

* **`AuthModule`** : Gestion du login, de la création de tokens JWT et des Guards de sécurité.
* **`UsersModule`** : Gestion des comptes système et des identifiants de connexion.
* **`ClientsModule`** : (CRM) Gestion des profils clients, des consentements RGPD et de l'assignation aux coachs.
* **`EventsModule`** : Cœur du planning. Gestion des séances (individuelles/collectives) et des réservations (`bookings`).
* **`ChatModule`** : Système de messagerie interne bidirectionnelle entre les clients et leur équipe (coach/responsable).
* **`ContractsModule`** : Suivi de la facturation, des abonnements et des packs de séances (catalogue d'offres).


## Contribution & Bonnes Pratiques

* **DTOs :** Toute nouvelle donnée entrante doit être validée par un DTO (`class-validator`) pour prévenir les injections.
* **Relations TypeORM :** Toujours faire attention aux contraintes `ON DELETE CASCADE` lors de la modification des entités.
* **Mises à jour Base de données :** Interdiction de modifier les entités TypeORM sans créer le script de migration Flyway correspondant (`V_X__nom_de_la_modif.sql`).
```