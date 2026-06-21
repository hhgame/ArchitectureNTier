import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProgrammesService } from './programmes.service';
import { ProgrammesController } from './programmes.controller';
import { Programme } from './entities/programme.entity';
import { ProgrammeExercice } from './entities/programme-exercice.entity';
import { Client } from '../clients/entities/client.entity';
import { Exercice } from '../exercices/entities/exercice.entity';

/**
 * Module de gestion des programmes d'entraînement.
 * * @description
 * Ce module est l'un des piliers de l'accompagnement sportif de la plateforme. 
 * Il permet aux coachs de concevoir des programmes structurés en associant 
 * des exercices spécifiques à des clients, tout en définissant des paramètres 
 * précis (séries, répétitions, temps de repos).
 */
@Module({
  /**
   * Importation des entités nécessaires à la construction d'un programme.
   * * - Programme : L'entité parente contenant le titre et l'objectif.
   * - ProgrammeExercice : Table de liaison gérant les détails de chaque exercice dans le programme.
   * - Client : Pour l'assignation du programme à un sportif.
   * - Exercice : Pour récupérer la base technique des mouvements.
   */
  imports: [
    TypeOrmModule.forFeature([
      Programme, 
      ProgrammeExercice, 
      Client, 
      Exercice
    ])
  ],

  /**
   * Contrôleur gérant les requêtes HTTP pour la création et la consultation des programmes.
   */
  controllers: [ProgrammesController],

  /**
   * Service contenant la logique métier (composition des exercices, calcul de volume, assignation).
   */
  providers: [ProgrammesService],
})
export class ProgrammesModule {}