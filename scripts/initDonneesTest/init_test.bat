@echo off
echo ===================================================
echo INJECTION DES DONNEES DE TEST (MIGRATION V3)
echo ===================================================
echo.
echo Ce script va preparer le jeu de donnees de test et 
echo l'appliquer automatiquement a la base de donnees.
pause

:: 1. On remonte de deux dossiers pour copier le fichier du dossier "test" vers "sql" en ajoutant le prefixe V3__
echo.
echo Copie du fichier SQL vers le dossier de migration...
copy "..\..\archiweb_2026_projets_gr01_bdd\test\jeu_de_donnees_test.sql" "..\..\archiweb_2026_projets_gr01_bdd\sql\V3__jeu_de_donnees_test.sql"

:: 2. On lance le script d'update qui se trouve dans l'autre dossier scripts
echo.
echo Lancement de la mise a jour de la base de donnees (Flyway)...
call "..\update_database\update_db.bat"

echo.
echo ===================================================
echo Termine ! Le jeu de donnees de test a ete injecte.
echo ===================================================
pause