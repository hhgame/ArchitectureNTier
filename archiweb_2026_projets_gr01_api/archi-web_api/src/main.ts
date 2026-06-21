import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * Fonction de démarrage (Bootstrap) de l'API NestJS.
 * * @description
 * Ce fichier est le point d'entrée unique de l'application. Il initialise le serveur, 
 * configure les middlewares globaux, la sécurité (CORS), la validation des données 
 * et génère la documentation Swagger.
 * * @async
 * @function bootstrap
 */
async function bootstrap() {
  /**
   * Création de l'instance de l'application à partir du module racine.
   */
  const app = await NestFactory.create(AppModule);

  /**
   * 1. CONFIGURATION GLOBALE
   * * @description 
   * Ajoute un préfixe global `api` à toutes les routes (ex: http://localhost:3000/api/users).
   */
  app.setGlobalPrefix('api');

  /**
   * CONFIGURATION DES CORS (Cross-Origin Resource Sharing)
   * * @description
   * Autorise les communications entre le backend et le frontend (typiquement Angular sur le port 4200).
   * Configure les méthodes HTTP autorisées et la gestion des headers de sécurité.
   */
  app.enableCors({
    origin: true, 
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });

  /**
   * ACTIVATION DE LA VALIDATION AUTOMATIQUE (ValidationPipe)
   * * @description
   * Utilise `class-validator` pour intercepter les requêtes entrantes.
   * - `whitelist: true` : Supprime les propriétés des DTO qui n'ont pas de décorateurs de validation.
   * - `forbidNonWhitelisted: true` : Renvoie une erreur 400 si un champ inconnu est envoyé.
   */
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, 
    forbidNonWhitelisted: true, 
  }));

  /**
   * 2. CONFIGURATION SWAGGER (OpenAPI)
   * * @description
   * Prépare la structure de la documentation interactive de l'API.
   * Inclut le support pour l'authentification Bearer (JWT) afin de tester les routes protégées.
   */
  const config = new DocumentBuilder()
    .setTitle('API Coach Sportif')
    .setDescription('Documentation technique complète de l\'API ArchiWeb pour la gestion de coaching.')
    .setVersion('1.0')
    .addBearerAuth() // Permet de saisir le token JWT dans Swagger UI
    .build();

  /**
   * GÉNÉRATION ET EXPOSITION DE SWAGGER
   * * @description
   * La documentation est accessible via l'URL : `/api/doc`.
   */
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/doc', app, document); 

  /**
   * DÉMARRAGE DU SERVEUR
   * * @description
   * L'application écoute par défaut sur le port 3000.
   */
  await app.listen(3000);
  console.log(`🚀 Application is running on: ${await app.getUrl()}/api`);
  console.log(`📄 Swagger documentation available at: ${await app.getUrl()}/api/doc`);
}

bootstrap();