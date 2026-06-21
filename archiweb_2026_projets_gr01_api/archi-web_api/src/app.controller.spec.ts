import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

/**
 * Suite de tests unitaires pour le contrôleur racine de l'application (AppController).
 * * @description
 * Ce fichier contient les tests de base permettant de vérifier que le "heartbeat" 
 * de l'application fonctionne et que le module racine est capable de répondre 
 * aux requêtes de santé (health check).
 */
describe('AppController', () => {
  /**
   * Instance du contrôleur racine.
   * @type {AppController}
   */
  let appController: AppController;

  /**
   * Initialisation de l'environnement de test avant chaque cas de test.
   * * @description
   * Prépare un module de test minimal incluant le contrôleur et son service 
   * pour simuler le comportement du point d'entrée de l'API.
   */
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  /**
   * Test du point de terminaison racine (GET /).
   * * @description
   * Vérifie que la méthode `getHello` renvoie bien le message de bienvenue 
   * par défaut, confirmant que le routage de base est opérationnel.
   */
  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });
});