import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OffersRoutingModule } from './offers-routing.module';

/**
 * Module de fonctionnalité (Feature Module) dédié aux Offres.
 * * @description
 * Ce module a pour rôle de regrouper et d'encapsuler toutes les logiques, 
 * composants (s'ils ne sont pas standalone) et routes liés à la gestion 
 * des offres (Abonnements et Packs de séances) de l'application.
 * * Il importe :
 * - `CommonModule` : Pour avoir accès aux directives Angular de base (ngIf, ngFor, etc.).
 * - `OffersRoutingModule` : Pour appliquer les routes spécifiques à ce périmètre métier.
 */
@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    OffersRoutingModule
  ]
})
export class OffersModule { }