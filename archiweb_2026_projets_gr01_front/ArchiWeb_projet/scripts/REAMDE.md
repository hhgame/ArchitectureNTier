# 🛠️ Scripts d'Automatisation - Documentation

Ce dossier contient des scripts utilitaires pour générer et consulter rapidement la documentation technique du projet (Compodoc).

## 📋 Sommaire

1. [Générer la documentation (Run)](#1-générer-la-documentation-run)
2. [Ouvrir la documentation Compodoc](#2-ouvrir-la-documentation-compodoc)
3. [Ouvrir la page d'accueil](#3-ouvrir-l'accueil)

---

## 1. Générer la documentation (Run)
**Dossier :** `run_documentation/`  
Ces scripts analysent le code source Angular et génèrent le site statique de documentation via Compodoc.

* **Windows :** Double-cliquez sur `run-doc.bat`
* **Linux/Mac :** `sh run-doc.sh`

> **Note :** Nécessite que les dépendances npm soient installées (`npm install`).

--- 

## 2. Ouvrir la documentation Compodoc
**Dossier :** `open_documentation/`  
Ouvre localement dans votre navigateur par défaut le rapport généré par Compodoc.

* **Windows :** Double-cliquez sur `open-doc.bat`
* **Linux/Mac :** `sh open-doc.sh`

---

## 3. Ouvrir l'accueil'
**Dossier :** `open_accueil/`  
Ouvre directement l'interface de l'accueil.

* **URL cible :** `http://localhost:4200`
* **Windows :** Double-cliquez sur `open-app.bat`
* **Linux/Mac :** `sh open-app.sh`

> **Note :** Le serveur Angular doit être lancé (`npm run start`) pour que la front soit accessible.