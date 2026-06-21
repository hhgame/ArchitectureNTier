@echo off
echo ===================================================
echo LANCEMENT DE LA RESTAURATION DE LA BASE DE DONNEES
echo ===================================================
echo.
echo Voici les sauvegardes disponibles dans ton dossier "archiweb_backups" :
echo ---------------------------------------------------
dir /b "../../archiweb_backups"
echo ---------------------------------------------------
echo.

set /p BACKUP_FILE="Copie-colle le nom complet du fichier a restaurer (puis appuie sur Entree) : "

echo.
echo Restauration en cours avec le fichier : %BACKUP_FILE% ...
echo (Cela ecrasera les donnees actuelles. Patiente un instant...)
echo.

docker exec -it archiweb-db-backup /restore.sh /backup/%BACKUP_FILE%

echo.
echo ===================================================
echo Restauration terminee ! Ta base de donnees est a jour.
echo ===================================================
pause