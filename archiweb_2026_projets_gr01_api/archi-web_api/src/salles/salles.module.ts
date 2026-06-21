import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SallesService } from './salles.service';
import { SallesController } from './salles.controller';
import { Salle } from './entities/salle.entity';
import { CoachSalleAffiliation } from './entities/coach-salle-affiliation.entity';

/**
 * Module de gestion des infrastructures (Salles de sport).
 * * @description
 * Ce module centralise la gestion des établissements physiques de l'organisation.
 * Il gère non seulement les informations des salles, mais aussi le système 
 * d'affiliation complexe permettant de lier des coachs à un ou plusieurs 
 * établissements spécifiques.
 */
@Module({
  /**
   * Importation des entités pilotées par ce module via TypeORM.
   * * - Salle : Représente l'infrastructure physique et ses informations (nom, adresse, responsable).
   * - CoachSalleAffiliation : Gère la table de liaison entre les coachs et les salles.
   */
  imports: [TypeOrmModule.forFeature([Salle, CoachSalleAffiliation])],
  
  /**
   * Contrôleur exposant les points de terminaison API pour la gestion des salles.
   */
  controllers: [SallesController],
  
  /**
   * Service contenant la logique métier (CRUD, recherche par responsable, gestion des affiliations).
   */
  providers: [SallesService],
})
export class SallesModule {}