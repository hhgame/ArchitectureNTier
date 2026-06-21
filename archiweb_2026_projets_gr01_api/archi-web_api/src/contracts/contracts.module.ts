import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContractsService } from './contracts.service';
import { ContractsController } from './contracts.controller';
import { Contract } from './entities/contracts.entity'; 
import { Offer } from '../offers/entities/offer.entity'; 
import { User } from '../users/entities/user.entity';
import { BillingModule } from '../billing/billing.module';

/**
 * Module de gestion des Contrats (Abonnements & Packs).
 * * Ce module est le "cœur économique" de l'application. Il permet de :
 * - Lier un Client (`User`) à une Offre (`Offer`) via un `Contract`.
 * - Initialiser les droits d'accès (Date de fin ou Solde de séances).
 * - Gérer le cycle de vie du contrat (Actif, Épuisé, Expiré).
 */
@Module({
  /**
   * Importation des entités nécessaires :
   * * `Contract` : L'entité principale gérée par ce module.
   * * `Offer` : Nécessaire pour lire les caractéristiques de l'offre achetée (durée, crédits).
   * * `User` : Nécessaire pour valider l'existence du client souscripteur.
   */
  imports: [
    TypeOrmModule.forFeature([Contract, Offer, User]),
    BillingModule,
  ],
  
  /**
   * Contrôleur exposant les routes API de souscription (/contracts).
   */
  controllers: [ContractsController],
  
  /**
   * Service contenant la logique métier (Initialisation des soldes, validation).
   */
  providers: [ContractsService],
  
  /**
   * Export du Service pour être utilisé par d'autres modules.
   * * Utilité majeure : Le module `Events` utilisera `ContractsService` pour 
   * décrémenter une séance sur le contrat actif lors d'une réservation.
   */
  exports: [ContractsService], 
})
export class ContractsModule {}
