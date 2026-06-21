# Structure & Guide de Développement (src/)

Ce dossier contient le code source de l'application. Nous suivons une architecture stricte pour séparer les responsabilités et garantir un code propre et évolutif.

## Anatomie d'un Composant
Chaque fonctionnalité est découpée en composants respectant la règle des trois fichiers :

1.  **`.ts` (La Logique)** : 
    * Utilisation des **Signaux (Signals)** pour la réactivité.
    * Gestion des données et appels aux services.
    * Strictement aucune manipulation directe du DOM.
2.  **`.html` (La Structure)** :
    * Utilisation de la nouvelle syntaxe de contrôle de flux (`@if`, `@for`, `@switch`).
    * Utilisation de composants partagés (UI) pour maintenir une cohérence visuelle.
3.  **`.scss` (Le Style local)** :
    * Contient uniquement le style spécifique au composant.
    * Utilisation de variables CSS pour les couleurs et espacements.


## Stratégie de Styling & Design System

Nous utilisons une approche hybride pour le design :

### 1. Styles Globaux (`styles.scss`)
Le fichier `src/styles.scss` est le cœur visuel de l'application. Il contient :
* **Les Variables CSS** : Couleurs de la charte (Emeraude, Gris, Ambre), typographies et rayons de bordure.
* **Reset & Normalisation** : Pour garantir le même affichage sur tous les navigateurs.
* **Classes Utilitaires** : Inspirées de Tailwind, elles permettent d'ajuster rapidement les marges, le flexbox ou les textes sans réécrire de CSS.

### 2. Styles de Composants
Chaque composant possède son propre fichier `.scss`. Grâce à l'**Encapsulation de Vue** d'Angular, les styles définis ici ne "bavent" pas sur les autres composants.
* *Règle :* Si un style est utilisé plus de trois fois, il doit être déplacé dans un fichier de mixins ou dans les styles globaux.


## Point d'Entrée : `app/`

Le dossier `app/` est le point de départ de toute la logique applicative.
* **App.component** : C'est le "shell" (la coquille) de l'application. Il contient généralement le `router-outlet` pour la navigation et les éléments persistants comme la `Navbar` ou le `Sidebar`.
* **App.config** : Définit les fournisseurs globaux (Routage, HTTP Client, Animations).


## Bonnes Pratiques au quotidien

* **DRY (Don't Repeat Yourself)** : Si un bloc HTML est répété, créez un composant dans `shared/`.
* **Typage Strict** : Tout ce qui sort du `.ts` doit être typé via des interfaces définies dans `data/models`.
* **Performance** : Privilégiez les composants `standalone` pour un chargement plus rapide.


*Note : Les détails spécifiques aux modules (Auth, Planning, Tracking) sont documentés dans leurs dossiers respectifs.*


