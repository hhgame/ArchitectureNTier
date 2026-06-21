@echo off
echo ===================================================
echo Recherche et application des mises a jour SQL...
echo ===================================================

cd ..\..

docker-compose up db-updater
echo.
echo Termine ! Verifie les logs ci-dessus pour voir ce qui a ete applique.
pause