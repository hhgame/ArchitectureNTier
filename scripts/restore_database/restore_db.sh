#!/bin/bash
echo "==================================================="
echo "LANCEMENT DE LA RESTAURATION DE LA BASE DE DONNÉES"
echo "==================================================="
echo ""
echo "Voici les sauvegardes disponibles dans ton dossier 'archiweb_backups' :"
echo "---------------------------------------------------"
ls -1 ../../archiweb_backups
echo "---------------------------------------------------"
echo ""

read -p "Copie-colle le nom complet du fichier à restaurer (puis appuie sur Entrée) : " BACKUP_FILE

echo ""
echo "Restauration en cours avec le fichier : $BACKUP_FILE ..."
echo "(Cela écrasera les données actuelles. Patiente un instant...)"
echo ""

docker exec -it archiweb-db-backup /restore.sh /backup/"$BACKUP_FILE"

echo ""
echo "==================================================="
echo "Restauration terminée ! Ta base de données est à jour."
echo "==================================================="