import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Auth } from './auth.service';

/**
 * Suite de tests unitaires pour le service d'authentification `Auth`.
 * * @description
 * Cette suite de tests utilise Jasmine et le TestBed d'Angular pour valider 
 * l'intégrité du service de sécurité. Elle s'assure que le service est 
 * correctement configuré pour interagir avec le module d'authentification NestJS.
 */
describe('Auth', () => {
  /**
   * Instance du service Auth à tester.
   * @type {Auth}
   */
  let service: Auth;

  /**
   * Configuration de l'environnement de test avant chaque cas de test (`it`).
   * * @description
   * Initialise le module de test Angular. 
   * **Note** : On importe `HttpClientTestingModule` pour éviter d'effectuer de 
   * vrais appels réseau pendant les tests et pour permettre le "mocking" des réponses.
   */
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [Auth]
    });
    service = TestBed.inject(Auth);
  });

  /**
   * Test de création (Smoke Test).
   * * @description
   * Vérifie que le service est correctement instancié et injecté. 
   * Si ce test échoue, cela indique généralement une dépendance manquante 
   * ou une erreur de configuration dans le constructeur du service.
   */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});