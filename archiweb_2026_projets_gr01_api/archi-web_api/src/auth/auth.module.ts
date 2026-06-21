import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt'; 
import { PassportModule } from '@nestjs/passport'; 
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { User } from '../users/entities/user.entity';
import { Client } from '../clients/entities/client.entity'; 
import { JwtStrategy } from './jwt.strategy';

/**
 * Module de gestion de l'Authentification.
 * * Ce module est responsable de :
 * - La configuration de Passport et JWT (Json Web Token).
 * - L'importation des entités `User` et `Client` pour interagir avec la base de données.
 * - La fourniture du service d'authentification et de la stratégie JWT au reste de l'application.
 * * @module AuthModule
 */
@Module({
  imports: [
    /** * Importation des entités TypeORM.
     * Permet d'injecter les Repository User et Client dans AuthService.
     */
    TypeOrmModule.forFeature([User, Client]),

    /** Activation du module de sécurité Passport. */
    PassportModule,

    /** * Configuration du module JWT.
     * Définit le secret de signature et la durée de vie du token (1 jour).
     * @todo Remplacer le secret par une variable d'environnement en production.
     */
    JwtModule.register({
      secret: 'SECRET_TEMPORAIRE_SUPER_SECRET', 
      signOptions: { expiresIn: '1d' }, 
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}