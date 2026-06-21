import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { Invoice } from './entities/invoice.entity';
import { Contract } from '../contracts/entities/contracts.entity';

/**
 * Module de gestion de la Facturation (Billing).
 * * Ce module centralise toute la logique comptable de l'application.
 * * Responsabilités :
 * - Enregistrement des entités `Invoice` et `Contract` pour l'injection de dépendances.
 * - Exposition du `BillingService` pour permettre la génération de factures depuis d'autres modules.
 */
@Module({
  /**
   * Importation des entités TypeORM.
   * * `Invoice` : L'entité principale gérée par ce module.
   * * `Contract` : Nécessaire car le Service doit lire les infos du contrat (Prix, Offre) pour générer la facture.
   */
  imports: [
    TypeOrmModule.forFeature([Invoice, Contract])
  ],

  /**
   * Le contrôleur exposant les routes API (Génération manuelle, Historique client).
   */
  controllers: [BillingController],

  /**
   * Le service contenant la logique métier (Calculs TVA, totaux, numérotation).
   */
  providers: [BillingService],

  /**
   * Export du Service pour qu'il soit utilisable par d'autres modules.
   * * Exemple d'usage futur : Le module `Payment` pourra appeler `billingService.generateInvoiceForContract()`
   * automatiquement une fois que Stripe aura confirmé le paiement.
   */
  exports: [BillingService],
})
export class BillingModule {}