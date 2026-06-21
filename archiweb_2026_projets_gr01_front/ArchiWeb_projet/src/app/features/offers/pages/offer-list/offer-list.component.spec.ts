import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OfferListComponent } from './offer-list.component';

/**
 * Suite de tests unitaires pour le composant OfferListComponent.
 * * @description
 * Ce fichier de test valide le bon fonctionnement technique du composant chargé 
 * d'afficher la liste des offres (abonnements et packs).
 * Il utilise Jasmine comme framework de test et TestBed pour la configuration de l'environnement Angular.
 * * ### Tests effectués :
 * 1. **Initialisation** : Vérifie que le composant peut être instancié correctement par le moteur Angular.
 */
describe('OfferListComponent', () => {
  /** Référence à l'instance du composant OfferListComponent */
  let component: OfferListComponent;
  /** Référence à la fixture de test (enveloppe du composant et de son DOM) */
  let fixture: ComponentFixture<OfferListComponent>;

  /**
   * Configuration de l'environnement de test avant chaque cas de test (`it`).
   * * @async
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      /** Importation du composant Standalone pour le test */
      imports: [OfferListComponent]
    })
    .compileComponents();
    
    /** Création de la fixture et récupération de l'instance du composant */
    fixture = TestBed.createComponent(OfferListComponent);
    component = fixture.componentInstance;
    
    /** Déclenchement de la première détection des changements d'Angular (ngOnInit, etc.) */
    fixture.detectChanges();
  });

  /**
   * Test de création élémentaire.
   * * @description
   * S'assure que l'objet `component` est défini et "truthy". Un échec ici indique 
   * généralement une erreur dans le constructeur, une dépendance manquante ou 
   * un problème dans le template HTML.
   */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});