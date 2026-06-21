@echo off
TITLE ArchiWeb 2026 - Launcher Automatique
CLS

ECHO ========================================================
ECHO      PROJET ARCHIWEB 2026 - LANCEMENT AUTOMATIQUE
ECHO ========================================================
ECHO.

cd ../..

:: 1. Vérification de Docker
docker --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    ECHO [ERREUR] Docker n'est pas installe ou n'est pas dans le PATH.
    PAUSE
    EXIT
)

ECHO [ETAPE 1/4] Installation des dependances locales (pour IDE)...
ECHO --------------------------------------------------------

:: Installation Back (Pour l'intellisense VSCode, même si Docker gère l'exec)
ECHO -- Installation Node Modules API...
cd "archiweb_2026_projets_gr01_api\archi-web_api"
call npm install
cd ..\..

:: Installation Front
ECHO -- Installation Node Modules Front...
cd "archiweb_2026_projets_gr01_front\ArchiWeb_projet"
call npm install
cd ..\..

ECHO.
ECHO [ETAPE 2/4] Nettoyage et Initialisation Docker...
ECHO --------------------------------------------------------
:: Arrêt propre et suppression des volumes pour rejouer le script SQL
docker-compose down -v

ECHO.
ECHO [ETAPE 3/4] Construction et Demarrage des Conteneurs...
ECHO --------------------------------------------------------
:: Build sans cache pour éviter les bugs et lancement détaché
docker-compose up --build -d

ECHO.
ECHO [ETAPE 4/4] Ouverture des interfaces...
ECHO --------------------------------------------------------
ECHO Attente du demarrage des services (10 secondes)...
timeout /t 10 /nobreak >nul

:: Ouvre Swagger
start "" "http://localhost:3000/api"
:: Ouvre Adminer
start "" "http://localhost:8080"

:: Si le front n'est pas dans Docker, on le lance ici dans une nouvelle fenêtre
ECHO.
ECHO Lancement du Frontend Angular (dans une nouvelle fenetre)...
cd "archiweb_2026_projets_gr01_front\ArchiWeb_projet"
start "ArchiWeb Frontend" npm start

ECHO.
ECHO ========================================================
ECHO          TOUT EST LANCE ! BONNE JOURNEE !
ECHO ========================================================
PAUSE