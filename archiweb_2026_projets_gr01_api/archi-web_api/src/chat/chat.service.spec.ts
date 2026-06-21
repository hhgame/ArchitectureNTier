import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';

/**
 * Tests unitaires pour le service ChatService.
 * * @description
 * Cette suite de tests s'assure que la logique métier liée à la messagerie
 * est correctement initialisée. Elle valide l'injection de dépendances
 * et la disponibilité du service au sein du conteneur de test NestJS.
 */
describe('ChatService', () => {
  /**
   * Instance du service de messagerie à tester.
   * @type {ChatService}
   */
  let service: ChatService;

  /**
   * Configuration de l'environnement de test avant chaque cas de test.
   * * @description
   * Initialise un module de test NestJS pour isoler le ChatService
   * et vérifier sa création correcte.
   */
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ChatService],
    }).compile();

    service = module.get<ChatService>(ChatService);
  });

  /**
   * Test de base : Vérification de l'instanciation.
   * * @description
   * S'assure que le service a été correctement injecté et n'est pas indéfini.
   */
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});