import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoachTrackingView } from './coach-tracking-view';

/**
 * Suite de tests unitaires pour le composant CoachTrackingView.
 * * @description
 * Ce fichier de test valide le bon fonctionnement technique du composant de suivi (tracking) coach.
 * Il utilise Jasmine comme framework de test et TestBed pour la configuration de l'environnement Angular.
 * * ### Tests effectués :
 * 1. **Initialisation** : Vérifie que le composant peut être instancié correctement par le moteur Angular.
 */
describe('CoachTrackingView', () => {
  /** Référence à l'instance du composant CoachTrackingView */
  let component: CoachTrackingView;
  /** Référence à la fixture de test (enveloppe du composant et de son DOM) */
  let fixture: ComponentFixture<CoachTrackingView>;

  /**
   * Configuration de l'environnement de test avant chaque cas de test (`it`).
   * * @async
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone pour le test */
      imports: [CoachTrackingView]
    })
    .compileComponents();

    /** Création de la fixture et récupération de l'instance du composant */
    fixture = TestBed.createComponent(CoachTrackingView);
    component = fixture.componentInstance;
    
    /** Attente que le cycle de vie initial et les promesses asynchrones soient terminés */
    await fixture.whenStable();
  });

  /**
   * Test de création élémentaire.
   * * @description
   * S'assure que l'objet `component` est défini et "truthy". Un échec ici indique 
   * généralement une erreur dans le constructeur ou une dépendance manquante.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});