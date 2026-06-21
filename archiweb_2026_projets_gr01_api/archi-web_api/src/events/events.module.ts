import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Contract } from '../contracts/entities/contracts.entity';
import { Booking } from './entities/booking.entity';
import { Event } from './entities/event.entity';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

/**
 * Module de gestion du planning et des réservations (Agenda).
 * * @description
 * Ce module est le cœur de l'application pour la gestion des séances de sport.
 * Il orchestre la création d'événements, le suivi des disponibilités des coachs
 * et le système de réservation pour les clients.
 */
@Module({
  /**
   * Importation des entités pilotées par ce module via TypeORM.
   * * - Event : Représente une séance ou un créneau dans l'agenda.
   * - Booking : Gère le lien entre un client et une séance.
   * - Contract : Utilisé par le service pour vérifier les droits de réservation (crédits restants).
   */
  imports: [TypeOrmModule.forFeature([Event, Booking, Contract])],

  /**
   * Contrôleur exposant les points de terminaison API pour l'agenda.
   */
  controllers: [EventsController],

  /**
   * Fournisseur de service contenant la logique métier complexe du planning.
   */
  providers: [EventsService],

  /**
   * Exportation du service pour permettre aux autres modules (comme le Dashboard)
   * d'accéder aux fonctionnalités de l'agenda.
   */
  exports: [EventsService],
})
export class EventsModule {}