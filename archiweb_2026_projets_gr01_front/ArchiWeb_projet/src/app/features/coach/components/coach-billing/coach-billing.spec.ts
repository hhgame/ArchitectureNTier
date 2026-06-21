import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoachBilling } from './coach-billing';

/**
 * Suite de tests unitaires pour le composant CoachBilling.
 * * @description
 * Ce fichier de test utilise le framework Jasmine et l'utilitaire TestBed d'Angular.
 * Il assure que le composant est correctement instancié et que ses dépendances 
 * (imports standalone) sont bien configurées.
 * * ### Scénarios testés :
 * 1. **Initialisation** : Vérifie que le composant est créé sans erreur par le moteur Angular.
 */
describe('CoachBilling', () => {
  /** Référence à l'instance du composant à tester */
  let component: CoachBilling;
  /** Référence à la fixture (enveloppe de test) du composant */
  let fixture: ComponentFixture<CoachBilling>;

  /**
   * Configuration de l'environnement de test avant chaque exécution.
   * * @async
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone pour le test */
      imports: [CoachBilling]
    })
    .compileComponents();

    /** Création de la fixture et récupération de l'instance du composant */
    fixture = TestBed.createComponent(CoachBilling);
    component = fixture.componentInstance;
    
    /** Attente que les cycles de détection de changements initiaux soient stables */
    await fixture.whenStable();
  });

  /**
   * Test de création basique.
   * * @description
   * Vérifie que le composant `CoachBilling` est "Truthy", ce qui confirme 
   * que l'injection de dépendances et la logique du constructeur fonctionnent.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});