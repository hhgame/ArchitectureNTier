#!/bin/bash

cd ../..


# Ouvrir la documentation dans le navigateur par défaut
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open documentation/index.html
elif command -v open >/dev/null 2>&1; then
  open documentation/index.html
else
  echo "Impossible d'ouvrir le navigateur automatiquement."
fi
