import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoachCalendar } from './coach-calendar';

/**
 * Suite de tests unitaires pour le composant CoachCalendar.
 * * @description
 * Ce fichier de test utilise Jasmine et TestBed pour valider le bon fonctionnement 
 * du calendrier de gestion des séances du coach.
 * * ### Objectifs des tests :
 * 1. **Vérification de l'instanciation** : S'assurer que le composant se charge sans erreur.
 * 2. **Intégration Standalone** : Valider que les dépendances (imports) sont correctement résolues.
 */
describe('CoachCalendar', () => {
  /** Référence à l'instance du composant CoachCalendar */
  let component: CoachCalendar;
  /** Référence à la fixture de test (environnement Angular simulé) */
  let fixture: ComponentFixture<CoachCalendar>;

  /**
   * Configuration de l'environnement de test avant chaque cas de test (`it`).
   * * @async
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone à tester */
      imports: [CoachCalendar]
    })
    .compileComponents();

    /** Création du composant dans le conteneur de test */
    fixture = TestBed.createComponent(CoachCalendar);
    component = fixture.componentInstance;
    
    /** Attente de la stabilisation du cycle de vie (promesses, détection de changements) */
    await fixture.whenStable();
  });

  /**
   * Test de validité de l'instance.
   * * @description
   * Confirme que le composant est bien défini. Un échec ici indique souvent 
   * une erreur dans le constructeur ou un import manquant.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});