#!/bin/bash
echo "==================================================="
echo "INJECTION DES DONNÉES DE TEST (MIGRATION V3)"
echo "==================================================="
echo ""
echo "Ce script va préparer le jeu de données de test et"
echo "l'appliquer automatiquement à la base de données."
echo "Appuyez sur Entrée pour continuer..."
read -r

# 1. On remonte de deux dossiers pour copier le fichier du dossier "test" vers "sql" en ajoutant le préfixe V3__
echo ""
echo "Copie du fichier SQL vers le dossier de migration..."
cp "../../archiweb_2026_projets_gr01_bdd/test/jeu_de_donnees_test.sql" "../../archiweb_2026_projets_gr01_bdd/sql/V3__jeu_de_donnees_test.sql"

# 2. On lance le script d'update qui se trouve dans l'autre dossier scripts
echo ""
echo "Lancement de la mise à jour de la base de données (Flyway)..."
bash "../update_database/update_db.sh"

echo ""
echo "==================================================="
echo "Terminé ! Le jeu de données de test a été injecté."
echo "==================================================="