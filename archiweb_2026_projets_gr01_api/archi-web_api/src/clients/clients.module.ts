import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contract } from '../contracts/entities/contracts.entity';
import { Booking } from '../events/entities/booking.entity';
import { User } from '../users/entities/user.entity';
import { ClientsController } from './clients.controller';
import { ClientsService } from './clients.service';
import { Client } from './entities/client.entity';

/**
 * Module de gestion des clients (CRM).
 * * @description
 * Ce module centralise toutes les fonctionnalités liées aux profils clients, 
 * incluant la gestion des informations personnelles, le suivi des objectifs 
 * sportifs et la conformité RGPD.
 * * Il orchestre les relations entre les utilisateurs, leurs contrats actifs 
 * et leurs historiques de réservations.
 */
@Module({
  /**
   * Importation des dépôts TypeORM nécessaires à la gestion des clients.
   * * Inclut :
   * - Client : Le profil détaillé.
   * - User : Le compte d'authentification lié.
   * - Contract : Pour vérifier les abonnements/packs en cours.
   * - Booking : Pour l'historique de présence aux séances.
   */
  imports: [TypeOrmModule.forFeature([Client, User, Contract, Booking])],
  
  /**
   * Contrôleur gérant les points de terminaison API du CRM Client.
   */
  controllers: [ClientsController],
  
  /**
   * Service contenant la logique métier (CRUD, calcul de statistiques, validation RGPD).
   */
  providers: [ClientsService],
  
  /**
   * Exportation du service pour permettre aux autres modules (comme Events ou Auth)
   * de consulter ou modifier les informations clients.
   */
  exports: [ClientsService],
})
export class ClientsModule {}