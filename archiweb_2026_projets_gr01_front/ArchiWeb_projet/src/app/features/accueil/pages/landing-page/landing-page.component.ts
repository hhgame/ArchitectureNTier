import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

/**
 * Composant de la page d'accueil (Landing Page).
 * * @description
 * Ce composant sert de vitrine publique pour l'application PulseFit.
 * Il intègre des animations au défilement (scroll reveal) via l'API `IntersectionObserver`
 * et des effets de parallaxe sur certains éléments visuels.
 */
@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss',
})
export class LandingPageComponent implements AfterViewInit, OnDestroy {
  /**
   * Indique si l'utilisateur a fait défiler la page vers le bas.
   * Utilisé pour compacter ou modifier le style de l'en-tête (header).
   */
  headerScrolled = false;

  /** Référence à l'élément racine du composant injectée dynamiquement. */
  private readonly hostElement = inject(ElementRef<HTMLElement>);
  
  /** Observateur d'intersection pour déclencher les animations d'apparition. */
  private observer?: IntersectionObserver;
  
  /** Identifiant de la frame d'animation (utilisé pour optimiser les calculs au scroll). */
  private frameHandle?: number;

  /**
   * Hook de cycle de vie appelé après l'initialisation de la vue.
   * * @description
   * Initialise les effets de parallaxe et configure l'IntersectionObserver 
   * pour animer l'apparition des éléments HTML possédant l'attribut `[data-reveal]`.
   */
  ngAfterViewInit(): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.updateScrollMotion();

    const revealElements = Array.from(
      this.hostElement.nativeElement.querySelectorAll('[data-reveal]'),
    ) as HTMLElement[];

    if (!revealElements.length) {
      return;
    }

    // Vérifie si l'utilisateur a activé la préférence de réduction des animations dans son OS
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      // Si les animations sont réduites ou non supportées, on affiche tout directement
      revealElements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.observer?.unobserve(entry.target); // On arrête d'observer une fois affiché
          }
        });
      },
      {
        threshold: 0.18,
        rootMargin: '0px 0px -10% 0px',
      },
    );

    revealElements.forEach((element) => this.observer?.observe(element));
  }

  /**
   * Hook de cycle de vie appelé avant la destruction du composant.
   * Nettoie les observateurs et annule les requêtes d'animation en attente 
   * pour éviter les fuites de mémoire.
   */
  ngOnDestroy(): void {
    this.observer?.disconnect();

    if (typeof window !== 'undefined' && this.frameHandle !== undefined) {
      window.cancelAnimationFrame(this.frameHandle);
    }
  }

  /**
   * Écouteur de l'événement de défilement (scroll) de la fenêtre.
   * * @description
   * Utilise `requestAnimationFrame` pour optimiser les performances et 
   * éviter de surcharger le thread principal lors du calcul des effets visuels.
   */
  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (typeof window === 'undefined' || this.frameHandle !== undefined) {
      return;
    }

    this.frameHandle = window.requestAnimationFrame(() => {
      this.updateScrollMotion();
      this.frameHandle = undefined;
    });
  }

  /**
   * Met à jour les variables CSS (Custom Properties) liées au défilement.
   * * @description
   * Calcule le décalage (shift) pour créer un effet de parallaxe sur la section héro
   * et la section des témoignages (proof), et met à jour l'état du header.
   * * @private
   */
  private updateScrollMotion(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const scrollY = window.scrollY;
    const heroShift = Math.min(scrollY * 0.045, 28);
    const proofShift = Math.min(Math.max(scrollY - 360, 0) * 0.03, 26);

    this.headerScrolled = scrollY > 18;
    this.hostElement.nativeElement.style.setProperty('--hero-parallax', `${heroShift.toFixed(2)}px`);
    this.hostElement.nativeElement.style.setProperty('--proof-parallax', `${proofShift.toFixed(2)}px`);
  }
}