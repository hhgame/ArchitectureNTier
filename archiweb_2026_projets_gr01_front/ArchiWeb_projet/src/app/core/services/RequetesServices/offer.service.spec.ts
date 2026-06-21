import { TestBed } from '@angular/core/testing';
import { OfferService } from './offer.service';

/**
 * Suite de tests unitaires pour le service OfferService.
 * * @description
 * Cette suite de tests utilise le framework Jasmine pour valider le bon fonctionnement 
 * du service de gestion des offres (catalogue). Elle vérifie notamment :
 * - L'instanciation correcte du service.
 * - (À venir) La validité des appels HTTP vers les routes d'offres.
 */
describe('OfferService', () => {
  /**
   * Instance du service à tester.
   * @type {OfferService}
   */
  let service: OfferService;

  /**
   * Configuration de l'environnement de test avant chaque cas de test (`it`).
   * * @description
   * Initialise le module de test Angular (`TestBed`) et injecte une instance 
   * fraîche du service `OfferService`.
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      // Note : HttpClientTestingModule devrait être ajouté ici pour tester les appels API réels
    });
    service = TestBed.inject(OfferService);
  });

  /**
   * Test de base : vérification de la création.
   * * @description
   * S'assure que le service est correctement injecté par le moteur d'injection 
   * de dépendances d'Angular et qu'il n'est pas nul.
   */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});