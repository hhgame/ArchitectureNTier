# Scripts d'Automatisation - ARCHIWEB 2026

Ce dossier contient l'ensemble des outils nécessaires pour gérer le cycle de vie du projet PulseFit (Démarrage, Base de données, Sauvegardes).

## Démarrage Rapide (Start)

### `start_project`

C'est le script principal pour lancer l'écosystème complet.

  * **Rôle** :
    1.  Vérifie la configuration Docker.
    2.  Installe les dépendances nécessaires.
    3.  Compile et lance les services (API, Front, MySQL).
  * **Utilisation** :
      * Windows : `start_project.bat`
      * Linux/Mac : `./start_project.sh`


## Gestion de la Base de Données

### `initDonneesTest`

Utilisé pour peupler l'application avec un environnement de démonstration.

  * **Rôle** : Injecte des jeux de données de test (utilisateurs fictifs, coachs, séances d'exemple, offres boutique) pour faciliter le développement et les tests unitaires.
  * **Quand l'utiliser** : Après une réinitialisation de la base ou lors de la première installation.

### `update_database`

Permet de synchroniser le schéma de la base de données.

  * **Rôle** : Applique les dernières migrations ou modifications structurelles du schéma SQL sans perdre les données existantes.
  * **Quand l'utiliser** : Après avoir récupéré une mise à jour du code (git pull) contenant des changements dans la structure des tables.

## Sauvegarde et Restauration

### `backup_database`

Sécurité et archivage de vos données.

  * **Rôle** : Génère un "dump" (export) complet de la base de données actuelle au format `.sql`. Les fichiers générés sont automatiquement stockés dans le dossier racine `/archiweb_backups`.
  * **Fréquence conseillée** : Avant chaque modification majeure ou une fois par semaine en phase de production.

### `restore_database`

Récupération en cas d'erreur ou migration de poste.

  * **Rôle** : Importe un fichier de sauvegarde existant depuis le dossier backups vers l'instance MySQL active.
  * **Attention** : Cette action écrase les données actuelles de la base avec le contenu de la sauvegarde choisie.


## Notes de sécurité

  * **Permissions** (Linux/Mac) : Si un script ne se lance pas, donnez-lui les droits d'exécution avec la commande :  
    `chmod +x nom_du_script.sh`
  * **Environnement** : Assurez-vous que votre fichier `.env` à la racine du projet est correctement configuré avant de lancer les scripts liés à la base de données.


*Dernière mise à jour : Mars 2026*