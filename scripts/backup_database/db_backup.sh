#!/bin/bash
echo "==================================================="
echo "Lancement de la sauvegarde manuelle de la base..."
echo "==================================================="
docker exec archiweb-db-backup /backup.sh
echo ""
echo "Sauvegarde terminée ! Regarde dans le dossier 'archiweb_backups'."