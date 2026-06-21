import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

/**
 * Définition des routes locales pour le module des offres.
 * * @description
 * Ce tableau a vocation à contenir les routes enfants spécifiques à la 
 * gestion des offres (ex: affichage de la liste, création d'une nouvelle offre, édition).
 * Il est injecté dans le routeur Angular via `RouterModule.forChild()`.
 */
const routes: Routes = [];

/**
 * Module de routage dédié à la fonctionnalité des Offres (Offers).
 * * @description
 * Ce module isole et gère la navigation interne propre au domaine métier des offres.
 * Il utilise `forChild()` car il s'agit d'un module de fonctionnalité (Feature Module) 
 * qui sera potentiellement chargé en Lazy-Loading, par opposition au module racine (AppModule) 
 * qui utilise `forRoot()`.
 */
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OffersRoutingModule { }