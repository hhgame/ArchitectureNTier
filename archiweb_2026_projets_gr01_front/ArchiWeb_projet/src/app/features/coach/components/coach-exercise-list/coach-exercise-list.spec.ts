import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoachExerciseList } from './coach-exercise-list';

/**
 * Suite de tests unitaires pour le composant CoachExerciseList.
 * * @description
 * Ce fichier de test utilise le framework Jasmine et l'utilitaire TestBed d'Angular pour valider 
 * le bon fonctionnement du composant de gestion de la bibliothèque d'exercices.
 * * ### Tests inclus :
 * 1. **Vérification de l'instanciation** : S'assure que le composant est correctement créé par le moteur Angular.
 */
describe('CoachExerciseList', () => {
  /** Référence à l'instance du composant à tester */
  let component: CoachExerciseList;
  /** Référence à la fixture de test (enveloppe du composant et de son template) */
  let fixture: ComponentFixture<CoachExerciseList>;

  /**
   * Configuration de l'environnement de test avant chaque exécution.
   * * @async
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone pour le test */
      imports: [CoachExerciseList]
    })
    .compileComponents();

    /** Création de la fixture et récupération de l'instance du composant */
    fixture = TestBed.createComponent(CoachExerciseList);
    component = fixture.componentInstance;
    
    /** Attente que le cycle de vie initial (détection de changements) soit terminé */
    await fixture.whenStable();
  });

  /**
   * Test de création basique.
   * * @description
   * Vérifie que l'objet `component` est défini. Un échec ici indique généralement 
   * un problème d'injection de dépendances ou une erreur dans le constructeur.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});