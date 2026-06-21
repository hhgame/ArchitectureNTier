import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';

// Imports des entités nécessaires pour les calculs
import { Invoice } from '../billing/entities/invoice.entity';
import { Contract } from '../contracts/entities/contracts.entity'; 
import { Event } from '../events/entities/event.entity';
import { Booking } from '../events/entities/booking.entity';

/**
 * Module responsable des Statistiques et du Tableau de Bord (Dashboard).
 * @description
 * * * **Responsabilité** :
 * Ce module n'a pas de tables propres (pas d'entités spécifiques Stats). 
 * Il agit comme un agrégateur de données provenant des autres modules métier.
 * * * **Fonctionnalités** :
 * - Calcul du Chiffre d'Affaires (via `Invoice`).
 * - Analyse de l'activité Clients (via `Contract`).
 * - Calcul du taux de remplissage des séances (via `Event` et `Booking`).
 * * * **Dépendances** :
 * Il importe les entités des modules `Billing`, `Contracts` et `Events` pour effectuer des requêtes d'analyse transverses.
 */
@Module({
  /**
   * Enregistrement des Entités pour l'injection des Repositories.
   * * `Invoice` : Pour sommer le montant HT (CA).
   * * `Contract` : Pour compter les clients actifs uniques.
   * * `Event` : Pour connaître la capacité totale offerte par le coach.
   * * `Booking` : Pour connaître le nombre d'inscrits réels (taux d'occupation).
   */
  imports: [
    TypeOrmModule.forFeature([Invoice, Contract, Event, Booking])
  ],

  /**
   * Le contrôleur exposant l'endpoint `/stats` pour le frontend.
   */
  controllers: [StatsController],

  /**
   * Le service contenant la logique d'agrégation SQL (`createQueryBuilder`).
   */
  providers: [StatsService]
})
export class StatsModule {}