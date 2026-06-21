#!/bin/bash

echo "========================================================"
echo "     PROJET ARCHIWEB 2026 - LANCEMENT AUTOMATIQUE"
echo "========================================================"
echo ""

cd ../..

# 1. Vérification Docker
if ! command -v docker &> /dev/null
then
    echo "[ERREUR] Docker n'est pas installé ou lancé."
    exit
fi

echo "[ETAPE 1/4] Installation des dépendances locales..."
# API
echo "-- API : npm install..."
cd ./archiweb_2026_projets_gr01_api/archi-web_api
npm install
cd ../..

# FRONT
echo "-- FRONT : npm install..."
cd ./archiweb_2026_projets_gr01_front/ArchiWeb_projet
npm install
cd ../..

echo ""
echo "[ETAPE 2/4] Nettoyage Docker..."
docker-compose down -v

echo ""
echo "[ETAPE 3/4] Construction et Démarrage..."
docker-compose up --build -d

echo ""
echo "[ETAPE 4/4] Ouverture..."
echo "Attente de 10 secondes..."
sleep 10

# Ouverture Navigateur (Compatible Mac/Linux)
if which xdg-open > /dev/null
then
  xdg-open "http://localhost:3000/api"
  xdg-open "http://localhost:8080"
elif which open > /dev/null
then
  open "http://localhost:3000/api"
  open "http://localhost:8080"
fi

echo "Lancement du Frontend..."
cd ./archiweb_2026_projets_gr01_front/ArchiWeb_projet
npm start