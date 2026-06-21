import { TestBed } from '@angular/core/testing';
import { Api } from './api.service';

/**
 * Suite de tests unitaires pour le service de base `Api`.
 * * @description
 * Cette suite de tests utilise Jasmine pour valider l'intégrité du service `Api`.
 * Étant donné que ce service sert de socle architectural (placeholder), les tests
 * se concentrent ici sur la validation de l'injection de dépendances.
 */
describe('Api', () => {
  /**
   * Instance du service Api à tester.
   * @type {Api}
   */
  let service: Api;

  /**
   * Configuration de l'environnement de test avant chaque exécution.
   * * @description
   * Initialise le module de test Angular via `TestBed`. 
   * Comme le service `Api` ne possède pas encore de dépendances externes (comme HttpClient),
   * le module est configuré vide.
   */
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Api);
  });

  /**
   * Test de création (Smoke Test).
   * * @description
   * Vérifie que le service est correctement reconnu par le framework et instancié.
   * C'est le test minimal pour garantir qu'aucune erreur de configuration n'empêche
   * le chargement du service.
   */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});