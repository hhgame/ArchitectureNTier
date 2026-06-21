# 🛠️ Scripts d'Automatisation - Documentation

Ce dossier contient des scripts utilitaires pour générer et consulter rapidement la documentation technique du projet (Compodoc & Swagger).

## 📋 Sommaire

1. [Générer la documentation (Run)](#1-générer-la-documentation-run)
2. [Ouvrir la documentation Compodoc](#2-ouvrir-la-documentation-compodoc)
3. [Ouvrir le Swagger API](#3-ouvrir-le-swagger-api)

---

## 1. Générer la documentation (Run)
**Dossier :** `run_documentation/`  
Ces scripts analysent le code source NestJS et génèrent le site statique de documentation via Compodoc.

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

## 3. Ouvrir le Swagger API
**Dossier :** `open_swagger/`  
Ouvre directement l'interface interactive Swagger UI pour tester les endpoints de l'API.

* **URL cible :** `http://localhost:3000/api/doc`
* **Windows :** Double-cliquez sur `open-swagger.bat`
* **Linux/Mac :** `sh open-swagger.sh`

> **Note :** Le serveur NestJS doit être lancé (`npm run start`) pour que Swagger soit accessible.