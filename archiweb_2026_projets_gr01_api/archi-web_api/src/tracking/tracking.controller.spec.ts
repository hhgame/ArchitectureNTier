import { Test, TestingModule } from '@nestjs/testing';
import { TrackingController } from './tracking.controller';
import { TrackingService } from './tracking.service';

/**
 * Suite de tests unitaires pour le contrôleur TrackingController.
 * * @description
 * Ce fichier de test assure la validation du bon chargement du contrôleur de suivi (Tracking).
 * Il vérifie que le conteneur d'injection de NestJS résout correctement les dépendances
 * entre le contrôleur et son service associé.
 */
describe('TrackingController', () => {
  /**
   * Instance du contrôleur de suivi à tester.
   * @type {TrackingController}
   */
  let controller: TrackingController;

  /**
   * Initialisation de l'environnement de test avant chaque exécution.
   * * @description
   * Crée un module de test (TestingModule) qui simule l'environnement NestJS.
   * On y injecte `TrackingController` et on fournit `TrackingService` comme provider.
   */
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TrackingController],
      providers: [TrackingService],
    }).compile();

    controller = module.get<TrackingController>(TrackingController);
  });

  /**
   * Test de base de définition.
   * * @description
   * Vérifie que l'instance du contrôleur est bien définie (non nulle) après 
   * l'initialisation du module de test.
   */
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});