import { Test, TestingModule } from '@nestjs/testing';
import { OffersService } from './offers.service';

/**
 * Suite de tests unitaires pour le service OffersService.
 * * @description
 * Ces tests s'assurent que la logique métier concernant le catalogue des offres 
 * est correctement initialisée. On vérifie que le service peut être instancié 
 * avec toutes ses dépendances injectées par le conteneur NestJS.
 */
describe('OffersService', () => {
  /**
   * Instance du service de gestion des offres à tester.
   * @type {OffersService}
   */
  let service: OffersService;

  /**
   * Configuration de l'environnement de test avant chaque exécution de test.
   * * @description
   * Prépare un module de test isolé pour vérifier la création du service 
   * indépendamment du reste de l'application.
   */
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OffersService],
    }).compile();

    service = module.get<OffersService>(OffersService);
  });

  /**
   * Test de vérification de l'existence.
   * * @description
   * Confirme que le service a été correctement défini et n'est pas "undefined".
   */
  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});