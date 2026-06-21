import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ClientsModule } from './clients/clients.module';
import { ContractsModule } from './contracts/contracts.module';
import { EventsModule } from './events/events.module';
import { OffersModule } from './offers/offers.module';
import { BillingModule } from './billing/billing.module';
import { StatsModule } from './stats/stats.module';
import { ExercicesModule } from './exercices/exercices.module';
import { TrackingModule } from './tracking/tracking.module';
import { TagsModule } from './tags/tags.module';
import { ProgrammesModule } from './programmes/programmes.module';
import { SallesModule } from './salles/salles.module';
import { ChatModule } from './chat/chat.module';

/**
 * Module racine de l'application (Main Entry Point).
 * * @description
 * Ce module orchestre l'ensemble de l'écosystème du backend. Il configure la connexion 
 * à la base de données MySQL via TypeORM et importe tous les domaines métiers de la plateforme 
 * (Utilisateurs, Contrats, Planning, Facturation, Tracking de santé, etc.).
 */
@Module({
  imports: [
    /**
     * Configuration globale de la base de données.
     * * @description
     * Utilise les variables d'environnement pour sécuriser les accès à MySQL. 
     * `autoLoadEntities` permet de détecter automatiquement les fichiers `.entity.ts` 
     * définis dans les sous-modules.
     */
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'archiweb_db',
      autoLoadEntities: true,
      synchronize: false, // Désactivé en production pour éviter les pertes de données accidentelles
    }),

    // --- Modules de Sécurité et Identité ---
    AuthModule,    // Authentification (JWT, Login, Register)
    UsersModule,   // Gestion administrative des utilisateurs

    // --- Modules Métiers (Cœur du produit) ---
    ClientsModule,    // CRM et fiches clients
    ContractsModule,  // Abonnements et engagements contractuels
    OffersModule,     // Catalogue de produits et services
    BillingModule,    // Facturation et transactions financières

    // --- Modules de Coaching et Programmation ---
    ExercicesModule,  // Bibliothèque d'exercices
    ProgrammesModule, // Conception de séances et de cycles d'entraînement
    EventsModule,     // Planning, rendez-vous et réservations

    // --- Modules de Suivi et Analyse ---
    TrackingModule,   // Données biométriques et performances (Garmin/Strava)
    TagsModule,       // Segmentation client (VIP, Blessé, etc.)
    StatsModule,      // Indicateurs KPI et Dashboard Coach

    // --- Modules d'Infrastructure et Communication ---
    SallesModule,     // Gestion des clubs et affiliations coachs
    ChatModule,       // Messagerie interne entre coachs et clients
  ],
  
  /**
   * Contrôleur racine (Health Check).
   */
  controllers: [AppController],
  
  /**
   * Service racine (Logique globale).
   */
  providers: [AppService],
})
export class AppModule {}