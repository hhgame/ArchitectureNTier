import { TestBed } from '@angular/core/testing';
import { App } from './app';

/**
 * Suite de tests unitaires pour le composant racine `App`.
 * * @description
 * Ce fichier contient les tests de validation du composant principal (Root Component).
 * Il utilise le `TestBed` d'Angular pour simuler l'environnement de rendu et vérifier 
 * que l'interface utilisateur (UI) répond correctement aux attentes initiales.
 * * ### Objectifs des tests :
 * 1. **Instanciation** : S'assurer que le composant `App` peut être créé sans erreur.
 * 2. **Intégrité du DOM** : Vérifier que les éléments structurels (comme le titre) sont présents.
 */
describe('App', () => {
  
  /**
   * Configuration de l'environnement de test avant chaque exécution.
   * * @description
   * Prépare un module de test dynamique. Comme `App` est un composant **Standalone**, 
   * il est ajouté directement dans le tableau des `imports`.
   */
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  /**
   * Test de création (Smoke Test).
   * * @description
   * Vérifie que l'injecteur d'Angular parvient à créer une instance valide du composant.
   * C'est le test de santé (health check) minimal du frontend.
   */
  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  /**
   * Test de rendu visuel du titre.
   * * @description
   * Simule un cycle de détection de changement (`detectChanges`) et attend la 
   * stabilisation du DOM pour vérifier que le titre de bienvenue "Hello, ArchiWeb_projet" 
   * est correctement injecté dans la balise `<h1>`.
   */
  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    // On déclenche la détection de changement pour mettre à jour le HTML
    fixture.detectChanges(); 
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    // Vérifie la présence du texte dans la balise h1
    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, ArchiWeb_projet');
  });
});