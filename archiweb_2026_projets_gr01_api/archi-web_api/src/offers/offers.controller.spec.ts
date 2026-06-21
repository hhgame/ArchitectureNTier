import { Test, TestingModule } from '@nestjs/testing';
import { OffersController } from './offers.controller';
import { OffersService } from './offers.service';

/**
 * Suite de tests unitaires pour le contrôleur OffersController.
 * * @description
 * Ces tests valident le bon fonctionnement du contrôleur gérant le catalogue d'offres.
 * On vérifie ici que le contrôleur est correctement instancié par le framework NestJS
 * avec ses dépendances (OffersService).
 */
describe('OffersController', () => {
  /**
   * Instance du contrôleur à tester.
   * @type {OffersController}
   */
  let controller: OffersController;

  /**
   * Initialisation de l'environnement de test avant chaque cas de test.
   * * @description
   * Utilise le TestingModule de NestJS pour simuler un conteneur d'injection de dépendances.
   * Cela permet d'isoler le contrôleur et de lui fournir une instance de service.
   */
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OffersController],
      providers: [OffersService],
    }).compile();

    controller = module.get<OffersController>(OffersController);
  });

  /**
   * Test de vérification de l'existence.
   * * @description
   * S'assure que le contrôleur a été correctement créé et injecté dans le module.
   */
  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});