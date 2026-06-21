import { Module } from '@nestjs/common';
import { ExercicesService } from './exercices.service';
import { ExercicesController } from './exercices.controller';
import { Exercice } from './entities/exercice.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * Module de gestion de la bibliothèque d'exercices.
 * * @description
 * Ce module permet de centraliser la base de connaissances des mouvements 
 * et exercices sportifs. Il est utilisé par les coachs pour construire 
 * des programmes d'entraînement personnalisés.
 */
@Module({
  /**
   * Importation du dépôt TypeORM pour l'entité Exercice.
   */
  imports: [TypeOrmModule.forFeature([Exercice])],
  
  /**
   * Contrôleur gérant les opérations CRUD sur les exercices.
   */
  controllers: [ExercicesController],
  
  /**
   * Service contenant la logique métier (recherche par muscle, niveau de difficulté, etc.).
   */
  providers: [ExercicesService],
})
export class ExercicesModule {}