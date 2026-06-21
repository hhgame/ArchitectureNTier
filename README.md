# ARCHIWEB 2026 - Système PulseFit

Bienvenue dans le dépôt maître du projet **ARCHIWEB 2026**. Cette solution complète (PulseFit) permet la gestion de coachings sportifs, incluant la planification de séances, une boutique en ligne, le suivi des performances et un module de facturation automatisé.

## Architecture du Projet

Le projet repose sur une architecture **Full-Stack orchestrée par Docker**, structurée en trois piliers principaux :

1.  **Frontend (Angular 18+)** : Une application SPA (Single Page Application) moderne utilisant des *Standalone Components*, RXJS pour la réactivité, et une interface stylisée en SCSS/Tailwind.
2.  **Backend (NestJS)** : Une API REST robuste gérant la logique métier, l'authentification sécurisée (JWT), et l'accès aux données via TypeORM.
3.  **Base de Données (MySQL 8.0)** : Une base de données relationnelle structurée pour gérer les utilisateurs (Clients, Coachs, Admins), les contrats, les exercices et les réservations.



### Structure des Dossiers
* `archiweb_2026_front` : Code source de l'interface utilisateur.
* `archiweb_2026_back` : Code source de l'API et logique serveur.
* `archiweb_2026_bdd` : Scripts SQL d'initialisation et configurations MySQL.
* `scripts/` : Scripts d'automatisation (`.sh` et `.bat`).


## Configuration & Variables d'Environnement

Ce projet utilise des variables d'environnement pour gérer la configuration sensible (mots de passe BDD, clés secrètes, etc.) et pour s'adapter aux différents environnements (Docker vs Local).

### Mise en place (À faire AVANT le démarrage)

1.  À la racine du projet, dupliquez le fichier `.env.example`.
2.  Renommez la copie en `.env`.
3.  Modifiez les valeurs si nécessaire (ce fichier est ignoré par Git pour des raisons de sécurité).

**IMPORTANT** : Cette étape est **obligatoire** avant d'exécuter les scripts de démarrage. Si le fichier `.env` n'existe pas, le conteneur Docker ne pourra pas démarrer correctement avec les bons paramètres.

### Détail des variables

| Variable | Description | Valeur par défaut (Dev) |
| :--- | :--- | :--- |
| `PORT` | Port d'écoute de l'API NestJS | `3000` |
| `DB_HOST` | Adresse du serveur MySQL | `mysql_db` (via Docker) |
| `DB_PORT` | Port MySQL | `3306` |
| `DB_USERNAME` | Utilisateur BDD | `root` |
| `DB_PASSWORD` | Mot de passe BDD | `root` |
| `DB_DATABASE` | Nom de la base de données | `archiweb_db` |
| `JWT_SECRET` | Clé privée pour chiffrer les tokens Auth | *Changer en prod* |


## Démarrage Automatique (start_project)

Une fois votre fichier `.env` configuré, vous n'avez pas besoin de taper des commandes Docker manuelles. Utilisez les scripts "clé en main" situés dans le dossier scripts/start_project :

* **Windows** : Lancez `start_project.bat`.
* **Mac/Linux** : Lancez `chmod +x start_project.sh && ./start_project.sh`.

**Ces scripts s'occupent de tout :**
* Ils créent et construisent le conteneur **Docker**.
* Ils réinitialisent la base de données avec les derniers schémas.
* Ils installent les dépendances (`node_modules`) compatibles dans chaque service.
* Ils lancent simultanément l'API (Port 3000) et le Front (Port 4200).


## Docker Compose & Services

Le fichier `docker-compose.yml` orchestre trois services qui communiquent sur un réseau isolé :

* **`db`** : Instance MySQL persistante.
* **`api`** : Le serveur NestJS (écoute sur le port 3000).
* **`front`** : L'application Angular (accessible sur le port 4200).



**Commandes manuelles utiles :**
* Recréer les conteneurs : `docker-compose up --build`
* Arrêter le système : `docker-compose down`
* Consulter les logs : `docker-compose logs -f [service_name]`

## Guide des Submodules Git

Si vous venez de cloner ce dépôt et que les dossiers `front` ou `back` sont vides, exécutez la commande suivante à la racine :

```bash
git submodule update --init --recursive
```

Cela téléchargera le code source de chaque composant du système PulseFit.

## Maintenance & Backups

Le dossier `archiweb_backups` contient des dumps SQL réguliers. Pour restaurer une base de données manuellement :
1.  Assurez-vous que le conteneur `db` est lancé.
2.  Utilisez un client SQL (DBeaver, MySQL Workbench) pointant sur `localhost:3306`.
3.  Exécutez le script souhaité depuis le dossier `init_newBdD`.


*Dernière mise à jour : Mars 2026 - Équipe PulseFit*
