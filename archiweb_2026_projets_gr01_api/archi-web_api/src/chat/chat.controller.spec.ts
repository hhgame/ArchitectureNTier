import { Test, TestingModule } from '@nestjs/testing';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

/**
 * Tests unitaires pour le contrôleur ChatController.
 * * @description
 * Cette suite de tests vérifie le bon fonctionnement du contrôleur de messagerie,
 * notamment son instanciation correcte avec ses dépendances (ChatService).
 */
describe('ChatController', () => {
  /**
   * Instance du contrôleur à tester.
   * @type {ChatController}
   */
  let controller: ChatController;

  /**
   * Initialisation de l'environnement de test avant chaque cas de test.
   * * @description
   * Crée un module de test NestJS en simulant les dépendances nécessaires
   * pour isoler le comportement de ChatController.
   */
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChatController],
      providers: [ChatService],
    }).compile();

    controller = module.get<ChatController>(ChatController);
  });

  /**
   * Test de base : Vérification de l'instanciation.
   * * @description
   * S'assure que le contrôleur a été correctement injecté et n'est pas indéfini.
   */
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});