# Backend - Plateforme Coach Sportif (ArchiWeb)

Bienvenue sur le cœur logistique de l'application. Ce backend, propulsé par **NestJS**, gère l'authentification, la planification, le suivi biométrique et la facturation.

## Architecture & Technologies
* **Framework :** NestJS (Node.js)
* **Base de Données :** MySQL (TypeORM)
* **Documentation :** Swagger (API interactive) & Compodoc (Architecture)
* **Validation :** Class-validator & Transformation DTO


## Gestion des Sauvegardes & Versioning SQL

Pour garantir la sécurité des données et permettre un retour en arrière (rollback), nous suivons une nomenclature stricte pour les fichiers `.sql`.

### 1. Nomenclature des fichiers
Les scripts SQL doivent être nommés selon le format suivant :
`V{VERSION}__{NOM_DESCRIPTIF}_{DATE}.sql`

* **Exemple :** `V1__init_schema_2024-03-25.sql`
* **Exemple :** `V2__add_tracking_table_2024-03-26.sql`

### 2. Procédures de Base de Données (Scripts)

#### Backup (Sauvegarde)
Avant toute modification majeure, effectuez un export :
```bash
mysqldump -u root -p archiweb_db > ./backups/V3__before_migration_stats.sql
```

#### Restore (Restauration)
Pour restaurer une version spécifique ou réinitialiser la base :
1. Videz la base de données actuelle.
2. Importez le fichier souhaité :
```bash
mysql -u root -p archiweb_db < ./backups/V2__stable_version.sql
```


## Installation & Lancement

1.  **Installation des dépendances :**
    ```bash
    npm install
    ```
2.  **Configuration de l'environnement :**
    Copiez le fichier `.env.example` vers `.env` et remplissez vos accès MySQL.
3.  **Lancement en mode développement :**
    ```bash
    npm run start:dev
    ```
	
## Comptes de Test par Défaut

Pour faciliter le développement et les tests, le script d'initialisation de la base de données (`V1__archiweb_BdD.sql`) inclut des comptes avec des rôles pré-configurés. 

**Le mot de passe pour tous ces comptes est identique :** `123456`

* **Administrateur** : `admin@pulsefit.fr` (ou `test.admin@uha.fr`)
* **Coach** : `test.coach@uha.fr`
* **Client** : `test.client@uha.fr`
* **Prospect** : `test.prospect@uha.fr`
* **Responsable de salle** : `test.responsable@uha.fr`


## Documentation & Automatisation

Nous utilisons des scripts automatisés pour faciliter l'accès à la documentation technique.

### Utilisation des scripts (`/scripts`)
Le dossier `scripts/` contient des utilitaires pour Windows (`.bat`) et Linux/Mac (`.sh`) :

* **Générer la Doc :** `/scripts/run_documentation/` (Analyse le code et crée le site Compodoc).
* **Lire la Doc :** `/scripts/open_documentation/` (Ouvre `index.html` de Compodoc).
* **Tester l'API :** `/scripts/open_swagger/` (Ouvre `http://localhost:3000/api/doc`).


## Flux de Mise à Jour (Update Process)

Pour chaque nouvelle fonctionnalité (Feature) ou correction (Bugfix) :

1.  **Code** : Développez la fonctionnalité dans son module dédié.
2.  **Doc** : Ajoutez les commentaires JSDoc (pour Compodoc) et les `@ApiProperty` (pour Swagger).
3.  **DB** : Si le schéma change, créez un nouveau script SQL `V_next`.
4.  **Test** : Lancez les tests unitaires :
    ```bash
    npm run test
    ```
5.  **Générer** : Lancez le script `run-doc` pour mettre à jour la documentation technique.


## Sécurité & RGPD
* **Mots de passe** : Hachés via `bcrypt`.
* **Accès** : Sécurisés par JWT (JSON Web Tokens).
* **Données Tracking** : Les données de santé sont liées à l'ID client avec suppression en cascade pour respecter le droit à l'oubli.

*Dernière mise à jour : Mars 2026 - Équipe de développement ArchiWeb*


