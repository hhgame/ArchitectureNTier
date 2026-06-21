import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrackingService } from './tracking.service';
import { TrackingController } from './tracking.controller';
import { TrackingData } from './entities/tracking-data.entity';
import { User } from '../users/entities/user.entity';

/**
 * Module de suivi des données de santé et de performance (Tracking).
 * * @description
 * Ce module permet de centraliser et d'historiser les indicateurs biométriques des clients 
 * (poids, calories, FC au repos, distance). 
 * * Il sert de base pour la génération de graphiques de progression et permet l'intégration
 * de données provenant de services tiers (Garmin, Strava, Apple Health).
 */
@Module({
  /**
   * Importation des entités nécessaires au module de suivi.
   * * - TrackingData : Stockage des mesures individuelles.
   * - User : Nécessaire pour valider l'existence du client et lier les données.
   */
  imports: [TypeOrmModule.forFeature([TrackingData, User])], 
  
  /**
   * Contrôleur exposant les API de lecture et d'écriture des données de suivi.
   */
  controllers: [TrackingController],
  
  /**
   * Service contenant la logique de calcul (moyennes, filtrage par date) et de persistance.
   */
  providers: [TrackingService],
  
  /**
   * Exportation du service pour permettre à d'autres modules (ex: Dashboard, Rapports)
   * d'accéder aux statistiques de santé des clients.
   */
  exports: [TrackingService],
})
export class TrackingModule {}