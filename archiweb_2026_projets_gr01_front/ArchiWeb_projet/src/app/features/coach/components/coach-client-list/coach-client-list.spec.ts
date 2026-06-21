import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoachClientList } from './coach-client-list';

/**
 * Suite de tests unitaires pour le composant CoachClientList.
 * * @description
 * Ce fichier assure la validité de l'instanciation du composant de gestion de la liste des clients.
 * Il utilise le framework Jasmine pour les assertions et TestBed pour simuler l'environnement Angular.
 * * ### Objectifs des tests :
 * 1. **Initialisation** : Garantir que le composant est créé sans erreur avec ses dépendances.
 * 2. **Rendu** : Vérifier que l'instance du composant (fixture) est opérationnelle après la compilation.
 */
describe('CoachClientList', () => {
  /** Référence à l'instance du composant à tester */
  let component: CoachClientList;
  
  /** Référence à l'outil de test Angular permettant de manipuler le composant et son DOM */
  let fixture: ComponentFixture<CoachClientList>;

  /**
   * Configuration de l'environnement de test avant chaque exécution.
   * @async
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone pour le tester isolément */
      imports: [CoachClientList]
    })
    .compileComponents();

    /** Création de la fixture et extraction de l'instance du composant */
    fixture = TestBed.createComponent(CoachClientList);
    component = fixture.componentInstance;
    
    /** Attente de la stabilisation du cycle de vie (promesses, détection de changements) */
    await fixture.whenStable();
  });

  /**
   * Test fondamental de création.
   * * @description
   * Vérifie que le composant est correctement instancié (Truthy). 
   * Un échec ici signale généralement un problème dans le constructeur ou une injection de service manquante.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});