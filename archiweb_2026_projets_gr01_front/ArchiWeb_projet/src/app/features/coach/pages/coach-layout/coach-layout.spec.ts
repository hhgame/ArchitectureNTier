import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoachLayout } from './coach-layout';

/**
 * Suite de tests unitaires pour le composant CoachLayout.
 * * @description
 * Ce fichier de test utilise le framework Jasmine pour valider le bon fonctionnement 
 * du squelette de l'interface (Layout) dédié aux coachs.
 * * ### Objectifs des tests :
 * 1. **Validation de l'instanciation** : S'assurer que le composant est créé sans erreur par le moteur Angular.
 * 2. **Configuration Standalone** : Vérifier que les imports et dépendances nécessaires au Layout sont correctement configurés.
 */
describe('CoachLayout', () => {
  /** Référence à l'instance du composant CoachLayout */
  let component: CoachLayout;
  
  /** Référence à la fixture de test (environnement de test entourant le composant) */
  let fixture: ComponentFixture<CoachLayout>;

  /**
   * Configuration de l'environnement de test avant chaque cas de test (`it`).
   * * @async
   * @description
   * Initialise le module de test avec le composant Standalone et compile les templates.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone à tester */
      imports: [CoachLayout]
    })
    .compileComponents();

    /** Création de la fixture et récupération de l'instance du composant */
    fixture = TestBed.createComponent(CoachLayout);
    component = fixture.componentInstance;
    
    /** Attente de la stabilisation du composant (cycles de vie initiaux) */
    await fixture.whenStable();
  });

  /**
   * Test de création élémentaire.
   * * @description
   * Vérifie que l'objet `component` est défini (Truthy). Un échec ici indique 
   * généralement une erreur de configuration dans les services injectés ou le constructeur.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});