import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CoachDashboard } from './coach-dashboard';

/**
 * Suite de tests unitaires pour le composant CoachDashboard.
 * * @description
 * Ce fichier de test utilise le framework Jasmine pour valider le bon fonctionnement 
 * du tableau de bord principal des coachs.
 * * ### Objectifs des tests :
 * 1. **Vérification de l'instanciation** : S'assurer que le composant est créé sans erreur technique.
 * 2. **Stabilité Standalone** : Confirmer que les imports et les dépendances du composant sont correctement résolus.
 */
describe('CoachDashboard', () => {
  /** Référence à l'instance du composant CoachDashboard */
  let component: CoachDashboard;
  /** Référence à la fixture de test (wrapper Angular) */
  let fixture: ComponentFixture<CoachDashboard>;

  /**
   * Configuration de l'environnement de test avant chaque cas de test.
   * * @async
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone pour le test */
      imports: [CoachDashboard]
    })
    .compileComponents();

    /** Création de la fixture et récupération de l'instance du composant */
    fixture = TestBed.createComponent(CoachDashboard);
    component = fixture.componentInstance;
    
    /** Attente que le composant soit stable (cycles de vie, détection de changements) */
    await fixture.whenStable();
  });

  /**
   * Test de création basique.
   * * @description
   * Vérifie que le composant `CoachDashboard` est bien défini (Truthy). 
   * Un échec ici indique généralement une erreur dans le constructeur ou un service injecté manquant.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});