import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnInit,
} from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {
  ProspectCoach,
  ProspectCoachReference,
  ProspectDataService,
  ProspectGym,
  ProspectOffer,
  ProspectRecentSearch,
} from '../../services/prospect-data.service';

/**
 * Interface représentant un coach favori ou récemment consulté.
 * * @description
 * Utilisée pour unifier l'affichage de l'historique et des favoris dans le widget latéral.
 */
interface ProspectFavoriteCoach {
  /** Identifiant unique du coach */
  id: number;
  /** Nom complet du coach */
  fullName: string;
  /** Spécialité principale du coach */
  specialty: string;
  /** URL de l'avatar du coach */
  avatarUrl: string;
  /** Libellé textuel indiquant à quand remonte la dernière consultation (ou "Favori") */
  lastSeen: string;
}

/**
 * Composant de la page d'accueil (Dashboard) du Prospect.
 * * @description
 * Ce composant centralise toutes les informations utiles pour un prospect connecté :
 * - Ses recherches récentes et ses coachs favoris (depuis le stockage local).
 * - Une sélection de coachs recommandés.
 * - Les offres associées au coach sélectionné.
 * - La liste des salles de sport (Gyms) disponibles.
 */
@Component({
  selector: 'app-home-prospect',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home-prospect.component.html',
  styleUrl: './home-prospect.component.scss',
})
export class HomeProspectComponent implements OnInit {
  /** Tableau utilitaire pour boucler sur l'affichage de 5 étoiles */
  readonly stars = [1, 2, 3, 4, 5];
  
  /** Images de couverture par défaut utilisées pour les fiches coachs */
  private readonly coachBannerImages: string[] = [
    'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?q=80&w=1200&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1200&auto=format&fit=crop',
  ];
  
  /** Images de profil par défaut utilisées si le coach n'a pas d'avatar */
  private readonly coachPortraitFallbacks: string[] = [
    'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1611672585731-fa10603fb9e0?auto=format&fit=crop&w=900&q=80',
  ];
  
  /** Prénom de l'utilisateur connecté affiché dans l'en-tête */
  userFirstName = 'Prospect';
  /** État d'ouverture du menu déroulant du profil utilisateur */
  isProfileMenuOpen = false;
  
  /** Indicateur de chargement pour les coachs recommandés */
  isLoadingRecommendedCoaches = false;
  /** Message d'erreur éventuel lors du chargement des coachs */
  recommendedCoachesApiError: string | null = null;
  
  /** Indicateur de chargement pour les offres */
  isLoadingOffers = false;
  /** Message d'erreur éventuel lors du chargement des offres */
  offersApiError: string | null = null;
  
  /** Indicateur de chargement pour les salles de sport */
  isLoadingGyms = false;
  /** Message d'erreur éventuel lors du chargement des salles */
  gymsApiError: string | null = null;

  /** Liste combinant les coachs favoris et récemment consultés par le prospect */
  favoriteOrRecentCoaches: ProspectFavoriteCoach[] = [];
  /** Liste des coachs recommandés par l'API */
  recommendedCoaches: ProspectCoach[] = [];
  /** Liste de toutes les offres disponibles (brutes de l'API) */
  allOffers: ProspectOffer[] = [];
  /** Liste des offres filtrées pour n'afficher que celles du coach actuellement sélectionné */
  filteredOffers: ProspectOffer[] = [];
  /** Le coach actuellement mis en avant (dont on affiche les offres) */
  selectedCoach: ProspectCoach | null = null;
  /** Liste des salles de sport disponibles */
  gyms: ProspectGym[] = [];

  /** Récapitulatif de la dernière recherche effectuée par le prospect */
  searchRecap: ProspectRecentSearch = {
    lastArea: 'Toutes zones',
    favoriteSpecialties: ['Toutes les specialites'],
    budgetRange: 'Tous budgets',
  };

  /**
   * Constructeur du composant HomeProspectComponent.
   * * @param {ProspectDataService} prospectDataService Service gérant l'état et les appels API pour les prospects.
   * @param {Router} router Service de navigation d'Angular.
   * @param {ElementRef} elementRef Référence à l'élément DOM du composant (utilisé pour les clics extérieurs).
   * @param {ChangeDetectorRef} cdr Service forçant la détection des changements d'Angular.
   */
  constructor(
    private readonly prospectDataService: ProspectDataService,
    private readonly router: Router,
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation.
   * Déclenche le chargement de toutes les sections de données nécessaires au tableau de bord.
   */
  ngOnInit(): void {
    this.loadUserProfile();
    this.loadLocalSections();
    this.loadRecommendedCoaches();
    this.loadOffers();
    this.loadGyms();
  }

  /**
   * Récupère les coachs recommandés depuis l'API et initialise le coach sélectionné par défaut.
   */
  loadRecommendedCoaches(): void {
    this.isLoadingRecommendedCoaches = true;
    this.recommendedCoachesApiError = null;

    this.prospectDataService.getCoaches().subscribe({
      next: (coaches) => {
        // On ne conserve que les 3 premiers coachs pour la recommandation
        this.recommendedCoaches = coaches.slice(0, 3);
        this.selectedCoach = this.recommendedCoaches[0] ?? null;
        this.applyOfferFilter();
        this.isLoadingRecommendedCoaches = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.recommendedCoaches = [];
        this.selectedCoach = null;
        this.filteredOffers = [];
        this.recommendedCoachesApiError =
          'Nous ne pouvons pas afficher les recommandations pour le moment. Vous pouvez reessayer dans quelques instants.';
        this.isLoadingRecommendedCoaches = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Récupère la liste globale des offres depuis l'API.
   */
  loadOffers(): void {
    this.isLoadingOffers = true;
    this.offersApiError = null;

    this.prospectDataService.getOffers().subscribe({
      next: (offers) => {
        this.allOffers = offers;
        this.applyOfferFilter();
        this.isLoadingOffers = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.allOffers = [];
        this.filteredOffers = [];
        this.offersApiError =
          'Nous ne pouvons pas afficher les offres pour le moment. Merci de reessayer dans quelques instants.';
        this.isLoadingOffers = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Récupère la liste globale des salles de sport (gyms) depuis l'API.
   */
  loadGyms(): void {
    this.isLoadingGyms = true;
    this.gymsApiError = null;

    this.prospectDataService.getGyms().subscribe({
      next: (gyms) => {
        this.gyms = gyms;
        this.isLoadingGyms = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.gyms = [];
        this.gymsApiError =
          'Nous ne pouvons pas afficher les salles pour le moment. Merci de reessayer dans quelques instants.';
        this.isLoadingGyms = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Récupère l'initiale de l'utilisateur pour l'afficher dans l'avatar du header.
   * * @returns {string} Première lettre du prénom en majuscule, ou 'P' par défaut.
   */
  get userInitial(): string {
    return this.userFirstName.trim().charAt(0).toUpperCase() || 'P';
  }

  /**
   * Redirige l'utilisateur vers le profil détaillé d'un coach et l'ajoute à l'historique local.
   * * @param {ProspectCoach} coach Le coach sélectionné.
   */
  goToCoachOffers(coach: ProspectCoach): void {
    this.prospectDataService.addRecentCoachVisit(coach);
    this.router.navigate(['/prospect/coach', coach.name]);
  }

  /**
   * Sélectionne un coach dans la vue, met à jour les offres affichées correspondantes,
   * et fait défiler la page de manière fluide jusqu'à la section des offres.
   * * @param {ProspectCoach} coach Le coach sélectionné dans l'interface.
   */
  selectCoach(coach: ProspectCoach): void {
    this.selectedCoach = coach;
    this.filteredOffers = this.allOffers.filter((offer) => offer.coach?.id === coach.id);

    setTimeout(() => {
      document
        .getElementById('coach-offers-section')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  /**
   * Ajoute l'offre sélectionnée dans le panier local et redirige vers la page de checkout.
   * * @param {ProspectOffer} offer L'offre (pack ou abonnement) que le prospect souhaite acheter.
   */
  subscribeToOffer(offer: ProspectOffer): void {
    this.prospectDataService.setCheckoutItem(offer);
    this.router.navigate(['/prospect/checkout']);
  }

  /**
   * Transforme et nettoie la chaîne de spécialités d'un coach en un tableau de mots-clés.
   * * @param {ProspectCoach} coach Le coach dont on veut extraire les spécialités.
   * @returns {string[]} Un tableau contenant jusqu'à 3 spécialités.
   */
  getCoachSpecialties(coach: ProspectCoach): string[] {
    if (!coach.specialty) {
      return ['Coaching sportif'];
    }

    return coach.specialty
      .split(/[,&/|]/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, 3);
  }

  /**
   * Calcule un nombre d'avis estimé basé sur la note du coach.
   * * @param {ProspectCoach} coach Le coach évalué.
   * @returns {number} Nombre d'avis estimé (minimum 12).
   */
  getEstimatedReviewCount(coach: ProspectCoach): number {
    return Math.max(12, Math.round(coach.rating * 18));
  }

  /**
   * Récupère une image de couverture (bannière) de manière déterministe basée sur un index.
   * * @param {number} index Index (généralement issu d'une boucle *ngFor).
   * @returns {string} URL de l'image.
   */
  getCoachBannerImage(index: number): string {
    return this.coachBannerImages[index % this.coachBannerImages.length];
  }

  /**
   * Récupère la photo du coach, ou une image par défaut (fallback) de manière déterministe si absente.
   * * @param {ProspectCoach} coach Le coach dont on veut afficher le portrait.
   * @param {number} index Index (issu de la boucle) pour choisir le fallback.
   * @returns {string} URL de l'avatar.
   */
  getCoachPortrait(coach: ProspectCoach, index: number): string {
    return coach.photoUrl || this.coachPortraitFallbacks[index % this.coachPortraitFallbacks.length];
  }

  /**
   * Ouvre ou ferme le menu déroulant de profil utilisateur.
   */
  toggleProfileMenu(): void {
    this.isProfileMenuOpen = !this.isProfileMenuOpen;
  }

  /**
   * Écouteur global sur le document pour fermer le menu profil si l'utilisateur clique en dehors.
   * * @param {MouseEvent} event L'événement de clic intercepté.
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isProfileMenuOpen) {
      return;
    }

    const target = event.target as Node | null;
    if (target && !this.elementRef.nativeElement.contains(target)) {
      this.isProfileMenuOpen = false;
    }
  }

  /**
   * Efface l'historique local du prospect (recherches et visites) et recharge la section.
   */
  clearProspectHistory(): void {
    this.prospectDataService.clearLocalHistory();
    this.loadLocalSections();
  }

  /**
   * Déconnecte l'utilisateur en purgeant le `localStorage` de ses tokens et données personnelles,
   * puis le redirige vers la racine du site.
   */
  logout(): void {
    const keysToRemove = [
      'token',
      'user',
      'userRole',
      'role',
      'prospect_recent_search',
      'prospect_favorite_coaches',
      'prospect_recent_coaches',
    ];

    keysToRemove.forEach((key) => localStorage.removeItem(key));
    this.isProfileMenuOpen = false;
    this.router.navigate(['/']);
  }

  /**
   * Récupère le profil de l'utilisateur connecté via l'API et extrait son prénom pour l'affichage.
   * * @private
   */
  private loadUserProfile(): void {
    this.prospectDataService.getUserProfile().subscribe({
      next: (profile) => {
        const firstName = this.extractFirstName(profile);
        this.userFirstName = firstName || 'Prospect';
        this.cdr.markForCheck();
      },
      error: () => {
        this.userFirstName = 'Prospect';
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Tente d'extraire le prénom de l'utilisateur en gérant les différentes structures 
   * possibles de l'objet profil retourné par l'API.
   * * @private
   * @param {any} profile L'objet profil brut.
   * @returns {string} Le prénom ou une chaîne vide.
   */
  private extractFirstName(profile: any): string {
    const directFirstName =
      profile?.prenom ||
      profile?.firstName ||
      profile?.firstname ||
      profile?.given_name ||
      '';

    if (directFirstName) {
      return String(directFirstName).trim();
    }

    const fullName = profile?.name || profile?.nomComplet || profile?.fullName || '';
    if (!fullName) {
      return '';
    }

    return String(fullName).trim().split(' ')[0] || '';
  }

  /**
   * Charge les données stockées localement (historique de recherche, coachs favoris et récents).
   * Construit la liste fusionnée à afficher dans le widget latéral (limité à 4 éléments).
   * * @private
   */
  private loadLocalSections(): void {
    this.searchRecap = this.prospectDataService.getRecentSearch() || {
      lastArea: 'Toutes zones',
      favoriteSpecialties: ['Toutes les specialites'],
      budgetRange: 'Tous budgets',
    };

    const favorites = this.prospectDataService
      .getFavoriteCoaches()
      .map((coach) => this.mapToFavoriteCoachView(coach, 'Favori'));
    const favoriteIds = new Set(favorites.map((coach) => coach.id));
    const recents = this.prospectDataService
      .getRecentCoaches()
      .filter((coach) => !favoriteIds.has(coach.id))
      .map((coach) =>
        this.mapToFavoriteCoachView(coach, this.formatSeenDate(coach.viewedAt)),
      );

    this.favoriteOrRecentCoaches = [...favorites, ...recents].slice(0, 4);
  }

  /**
   * Normalise un coach venant du LocalStorage en objet d'interface `ProspectFavoriteCoach`.
   * * @private
   * @param {ProspectCoachReference} coach Données du coach.
   * @param {string} lastSeen Label de la dernière vue (ex: "Favori", "Vu il y a 2h").
   * @returns {ProspectFavoriteCoach} L'objet normalisé.
   */
  private mapToFavoriteCoachView(
    coach: ProspectCoachReference,
    lastSeen: string,
  ): ProspectFavoriteCoach {
    return {
      id: coach.id,
      fullName: coach.name,
      specialty: coach.specialty,
      avatarUrl: coach.photoUrl,
      lastSeen,
    };
  }

  /**
   * Formate une date ISO en une chaîne de caractère relative compréhensible par l'humain 
   * (ex: "Vu il y a 15 min", "Vu il y a 2 jours").
   * * @private
   * @param {string} isoDate La date au format ISO.
   * @returns {string} Le texte relatif formaté.
   */
  private formatSeenDate(isoDate?: string): string {
    if (!isoDate) {
      return 'Consulte recemment';
    }

    const viewedAt = new Date(isoDate).getTime();
    const deltaMs = Date.now() - viewedAt;

    if (Number.isNaN(viewedAt) || deltaMs < 0) {
      return 'Consulte recemment';
    }

    const minutes = Math.floor(deltaMs / 60000);
    if (minutes < 60) {
      return minutes <= 1 ? 'Vu il y a 1 min' : `Vu il y a ${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return hours === 1 ? 'Vu il y a 1 h' : `Vu il y a ${hours} h`;
    }

    const days = Math.floor(hours / 24);
    return days === 1 ? 'Vu il y a 1 jour' : `Vu il y a ${days} jours`;
  }

  /**
   * Filtre la liste des offres en fonction du coach actuellement sélectionné dans la vue.
   * * @private
   */
  private applyOfferFilter(): void {
    if (!this.selectedCoach) {
      this.filteredOffers = [];
      return;
    }

    this.filteredOffers = this.allOffers.filter(
      (offer) => offer.coach?.id === this.selectedCoach?.id,
    );
  }

}