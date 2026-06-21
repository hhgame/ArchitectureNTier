#!/bin/bash
echo "==================================================="
echo "Recherche et application des mises à jour SQL..."
echo "==================================================="

cd ../..

docker-compose up db-updater
echo ""
echo "Terminé ! Vérifie les logs ci-dessus pour voir ce qui a été appliqué."