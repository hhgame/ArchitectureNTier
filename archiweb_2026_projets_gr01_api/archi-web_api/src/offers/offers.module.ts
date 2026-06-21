import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OffersService } from './offers.service';
import { OffersController } from './offers.controller';
import { Offer } from './entities/offer.entity';

/**
 * Module de gestion du catalogue des offres.
 * * @description
 * Ce module centralise la gestion des abonnements et des packs de séances. 
 * Il permet aux administrateurs de définir les tarifs, la durée de validité 
 * et les types d'offres proposés aux clients de la plateforme.
 */
@Module({
  /**
   * Importation du dépôt TypeORM pour l'entité Offer.
   * * @description
   * Permet l'accès aux données des offres (prix, taxes, nombre de séances) 
   * dans toute l'application.
   */
  imports: [TypeOrmModule.forFeature([Offer])],
  
  /**
   * Contrôleur exposant les points de terminaison pour la consultation 
   * et la gestion du catalogue commercial.
   */
  controllers: [OffersController],
  
  /**
   * Service contenant la logique métier (calculs, filtrage des offres actives).
   */
  providers: [OffersService],
})
export class OffersModule {}