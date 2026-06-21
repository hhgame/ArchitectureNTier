import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { finalize } from 'rxjs';
import {
  ProspectCoach,
  ProspectDataService,
  ProspectGym,
} from '../../services/prospect-data.service';

/**
 * Type définissant les onglets disponibles pour la recherche.
 * Peut être la recherche de coachs ('coach') ou de salles ('gym').
 */
type SearchTab = 'coach' | 'gym';

/**
 * Composant de recherche (Search) pour les prospects.
 * * @description
 * Ce composant permet à un prospect de rechercher et de filtrer des coachs sportifs
 * ou des salles de sport (gyms). Il inclut des filtres par texte, spécialité et budget,
 * et mémorise les recherches récentes de l'utilisateur.
 */
@Component({
  selector: 'app-coach-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './coach-search.component.html',
})
export class CoachSearchComponent implements OnInit {
  /** Onglet actuellement actif ('coach' ou 'gym') */
  activeTab: SearchTab = 'coach';
  
  /** Terme de recherche textuel saisi par l'utilisateur */
  searchTerm = '';
  /** Spécialité sportive sélectionnée dans les filtres (par défaut 'all') */
  selectedSpecialty = 'all';
  /** Budget maximum sélectionné via le slider (par défaut 150) */
  selectedBudget = 150;
  
  /** Indicateur de chargement pour la liste des coachs */
  isLoadingCoaches = false;
  /** Message d'erreur éventuel lors du chargement des coachs */
  coachesApiError: string | null = null;
  
  /** Indicateur de chargement pour la liste des salles de sport */
  isLoadingGyms = false;
  /** Message d'erreur éventuel lors du chargement des salles de sport */
  gymsApiError: string | null = null;

  /** Liste des spécialités disponibles pour le menu déroulant de filtrage */
  readonly specialtyOptions: string[] = [
    'all',
    'Musculation',
    'Yoga',
    'CrossFit',
    'Cardio',
    'Pilates',
    'Running',
  ];

  /** Tableau contenant la liste brute des coachs récupérés depuis l'API */
  coaches: ProspectCoach[] = [];
  /** Tableau contenant la liste brute des salles de sport récupérées depuis l'API */
  gyms: ProspectGym[] = [];

  /**
   * Constructeur du composant CoachSearchComponent.
   * * @param {ProspectDataService} prospectDataService Service de gestion des données prospect (API + état local).
   * @param {ChangeDetectorRef} cdr Service forçant la détection des changements d'Angular.
   * @param {ActivatedRoute} route Service d'accès aux paramètres de l'URL active.
   * @param {Router} router Service de navigation Angular.
   */
  constructor(
    private readonly prospectDataService: ProspectDataService,
    private readonly cdr: ChangeDetectorRef,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation du composant.
   * * @description
   * Vérifie les paramètres de l'URL pour déterminer quel onglet ouvrir par défaut.
   * Si aucun paramètre n'est spécifié, charge la liste des coachs.
   */
  ngOnInit(): void {
    const requestedTab = this.route.snapshot.queryParamMap.get('tab');
    if (requestedTab === 'gym') {
      this.setActiveTab('gym');
      return;
    }

    this.loadCoaches();
  }

  /**
   * Récupère la liste des coachs via le service de données prospect.
   * Gère les états de chargement, de succès et d'erreur, et enregistre la recherche si succès.
   */
  loadCoaches(): void {
    this.isLoadingCoaches = true;
    this.coachesApiError = null;

    this.prospectDataService
      .getCoaches()
      .pipe(
        finalize(() => {
          this.isLoadingCoaches = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (coaches) => {
          this.coaches = coaches;
          this.persistRecentSearchIfSuccessful();
        },
        error: () => {
          this.coaches = [];
          this.coachesApiError =
            'Le service de recherche est temporairement indisponible. Merci de reessayer dans un instant.';
        },
      });
  }

  /**
   * Récupère la liste des salles de sport (gyms) via le service de données prospect.
   * Gère les états de chargement, de succès et d'erreur.
   */
  loadGyms(): void {
    this.isLoadingGyms = true;
    this.gymsApiError = null;

    this.prospectDataService
      .getGyms()
      .pipe(
        finalize(() => {
          this.isLoadingGyms = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (gyms) => {
          this.gyms = gyms;
        },
        error: () => {
          this.gyms = [];
          this.gymsApiError =
            'Le service de recherche des salles est temporairement indisponible. Merci de reessayer dans un instant.';
        },
      });
  }

  /**
   * Propriété calculée retournant la liste des coachs filtrée selon les critères actuels 
   * (texte, spécialité, budget).
   * * @returns {ProspectCoach[]} Liste filtrée des coachs.
   */
  get filteredCoaches(): ProspectCoach[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.coaches.filter((coach) => {
      const matchText =
        !term ||
        coach.name.toLowerCase().includes(term) ||
        coach.location.toLowerCase().includes(term);

      const matchSpecialty =
        this.selectedSpecialty === 'all' ||
        coach.specialty === this.selectedSpecialty;

      const matchBudget = this.matchesBudget(coach.price);

      return matchText && matchSpecialty && matchBudget;
    });
  }

  /**
   * Propriété calculée retournant la liste des salles de sport filtrée selon les critères actuels
   * (texte, équipements, budget).
   * * @returns {ProspectGym[]} Liste filtrée des salles.
   */
  get filteredGyms(): ProspectGym[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.gyms.filter((gym) => {
      const matchText =
        !term ||
        gym.name.toLowerCase().includes(term) ||
        gym.address.toLowerCase().includes(term) ||
        gym.equipments.some((item) => item.toLowerCase().includes(term));

      const matchBudget = this.matchesBudget(gym.price);
      return matchText && matchBudget;
    });
  }

  /**
   * Navigue vers le profil d'un coach (pour voir ses offres) et enregistre la visite dans l'historique local.
   * * @param {ProspectCoach} coach Le coach sélectionné.
   */
  goToCoachOffers(coach: ProspectCoach): void {
    this.prospectDataService.addRecentCoachVisit(coach);
    this.router.navigate(['/prospect/coach', coach.name]);
  }

  /**
   * Réinitialise tous les filtres de recherche à leurs valeurs par défaut.
   */
  resetFilters(): void {
    this.searchTerm = '';
    this.selectedSpecialty = 'all';
    this.selectedBudget = 150;
  }

  /**
   * Événement déclenché lors d'un changement de critère de recherche textuel ou par spécialité.
   * Enregistre la recherche récente si les résultats sont fructueux.
   */
  onSearchCriteriaChanged(): void {
    this.persistRecentSearchIfSuccessful();
  }

  /**
   * Événement déclenché lors du déplacement du curseur de budget.
   * * @param {number | string} value La nouvelle valeur du budget.
   */
  onBudgetSliderChanged(value: number | string): void {
    const numericValue = Number(value);
    this.selectedBudget = Number.isNaN(numericValue) ? 150 : numericValue;
    this.persistRecentSearchIfSuccessful();
  }

  /**
   * Navigue vers le tableau de bord (Home) du prospect.
   */
  goToHome(): void {
    this.router.navigate(['/prospect/home']);
  }

  /**
   * Affiche le profil complet d'un coach et l'ajoute aux visites récentes.
   * * @param {ProspectCoach} coach Le coach à afficher.
   */
  viewCoachProfile(coach: ProspectCoach): void {
    this.prospectDataService.addRecentCoachVisit(coach);
    this.router.navigate(['/prospect/coach', coach.name]);
  }

  /**
   * Ajoute ou retire un coach de la liste des favoris du prospect.
   * * @param {ProspectCoach} coach Le coach ciblé.
   */
  toggleFavoriteCoach(coach: ProspectCoach): void {
    this.prospectDataService.toggleFavoriteCoach(coach);
  }

  /**
   * Vérifie si un coach spécifique fait partie des favoris du prospect.
   * * @param {number} coachId L'identifiant du coach.
   * @returns {boolean} True si le coach est un favori.
   */
  isCoachFavorite(coachId: number): boolean {
    return this.prospectDataService.isFavoriteCoach(coachId);
  }

  /**
   * Change l'onglet actif (Coachs / Salles), réinitialise les filtres,
   * et charge les données correspondantes si elles ne sont pas encore chargées.
   * * @param {SearchTab} tab Le nom de l'onglet ciblé.
   */
  setActiveTab(tab: SearchTab): void {
    this.activeTab = tab;
    this.resetFilters();

    if (
      tab === 'coach' &&
      !this.isLoadingCoaches &&
      this.coaches.length === 0 &&
      !this.coachesApiError
    ) {
      this.loadCoaches();
    }

    if (
      tab === 'gym' &&
      !this.isLoadingGyms &&
      this.gyms.length === 0 &&
      !this.gymsApiError
    ) {
      this.loadGyms();
    }

    this.persistRecentSearchIfSuccessful();
  }

  /**
   * Vérifie si un prix est inférieur ou égal au budget sélectionné.
   * * @private
   * @param {number} price Le prix à vérifier.
   * @returns {boolean} True si le prix rentre dans le budget.
   */
  private matchesBudget(price: number): boolean {
    return price <= this.selectedBudget;
  }

  /**
   * Enregistre les critères de recherche actuels dans l'historique du prospect,
   * mais uniquement si l'onglet est 'coach', qu'il n'y a pas d'erreur et qu'il y a des résultats.
   * * @private
   */
  private persistRecentSearchIfSuccessful(): void {
    if (
      this.activeTab !== 'coach' ||
      this.isLoadingCoaches ||
      !!this.coachesApiError ||
      this.filteredCoaches.length === 0
    ) {
      return;
    }

    const selectedSpecialties =
      this.selectedSpecialty === 'all'
        ? ['Toutes les specialites']
        : [this.selectedSpecialty];

    const selectedBudgetLabel =
      this.selectedBudget >= 150
        ? 'Tous budgets'
        : `Jusqu a ${this.selectedBudget} EUR`;
    const lastArea = this.searchTerm.trim() || 'Toutes zones';

    this.prospectDataService.saveRecentSearch({
      lastArea,
      favoriteSpecialties: selectedSpecialties,
      budgetRange: selectedBudgetLabel,
    });
  }
}