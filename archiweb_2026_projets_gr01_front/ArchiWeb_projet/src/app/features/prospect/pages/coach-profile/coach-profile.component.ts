import { CommonModule, Location } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ProspectCoach,
  ProspectDataService,
  ProspectOffer,
} from '../../services/prospect-data.service';

/**
 * Composant affichant le profil détaillé d'un coach pour un prospect.
 * * @description
 * Ce composant permet à un prospect de consulter les informations d'un coach spécifique 
 * (bio, spécialité, note) ainsi que les offres (packs/abonnements) que ce dernier propose.
 * Depuis cette page, le prospect peut sélectionner une offre et procéder au paiement (checkout).
 */
@Component({
  selector: 'app-coach-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './coach-profile.component.html',
})
export class CoachProfileComponent implements OnInit {
  /** Données du coach actuellement affiché. Initialisé avec des valeurs par défaut pour l'affichage (mock). */
  coach: ProspectCoach = {
    id: 0,
    name: 'Coach Prospect',
    specialty: 'Coaching sportif',
    location: 'France',
    rating: 4.8,
    price: 45,
    photoUrl:
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    bio:
      'Je vous accompagne avec une approche progressive, axee sur la technique, la constance et le plaisir. Mon objectif: construire un plan d entrainement realiste qui s adapte a votre rythme de vie.',
    freePrograms: [],
    reviews: [],
  };
  
  /** Liste complète de toutes les offres disponibles récupérées depuis l'API */
  allOffers: ProspectOffer[] = [];
  /** Liste des offres filtrées n'appartenant qu'au coach actuellement affiché */
  coachOffers: ProspectOffer[] = [];
  /** Indicateur d'état de chargement des offres */
  isLoadingOffers = false;
  /** Message d'erreur éventuel en cas d'échec du chargement des offres */
  offersApiError: string | null = null;

  /**
   * Constructeur du composant CoachProfileComponent.
   * * @param {Location} location Service pour gérer la navigation dans l'historique du navigateur (bouton retour).
   * @param {ActivatedRoute} route Service fournissant l'accès aux paramètres de l'URL active.
   * @param {Router} router Service de navigation Angular.
   * @param {ProspectDataService} prospectDataService Service gérant l'état et les données des prospects (coachs, offres, panier).
   * @param {ChangeDetectorRef} cdr Service forçant la détection des changements d'Angular.
   */
  constructor(
    private readonly location: Location,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly prospectDataService: ProspectDataService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation.
   * * @description
   * Charge d'abord l'ensemble des offres. Puis, s'abonne aux paramètres de l'URL pour récupérer 
   * le nom du coach. Cherche le coach correspondant et filtre ses offres spécifiques. En cas d'erreur 
   * ou si le coach n'est pas trouvé, redirige automatiquement vers la page de recherche.
   */
  ngOnInit(): void {
    this.loadOffers();

    this.route.paramMap.subscribe((params) => {
      const routeName = params.get('name');

      if (!routeName) {
        this.router.navigate(['/prospect/search']);
        return;
      }

      const decodedName = decodeURIComponent(routeName);
      this.prospectDataService.getCoachByName(decodedName).subscribe((coach) => {
        if (coach) {
          this.coach = coach;
          this.filterCoachOffers();
          this.cdr.markForCheck();
          return;
        }

        this.router.navigate(['/prospect/search']);
      });
    });
  }

  /**
   * Génère un tableau de 5 éléments utilisé pour l'affichage itératif des étoiles de notation dans le template HTML.
   * * @returns {number[]} Un tableau d'entiers de 1 à 5.
   */
  get stars(): number[] {
    return Array.from({ length: 5 }, (_, index) => index + 1);
  }

  /**
   * Enregistre l'offre choisie dans le panier local et redirige le prospect vers le tunnel de paiement (checkout).
   * * @param {ProspectOffer} offer L'offre (pack ou abonnement) sélectionnée par le prospect.
   */
  subscribeToOffer(offer: ProspectOffer): void {
    this.prospectDataService.setCheckoutItem(offer);
    this.router.navigate(['/prospect/checkout']);
  }

  /**
   * Retourne à la page précédente dans l'historique de navigation du navigateur.
   */
  goBack(): void {
    this.location.back();
  }

  /**
   * Charge l'ensemble des offres depuis l'API via le service de données prospect.
   * Met à jour l'état de chargement et filtre immédiatement les offres pour le coach actuel si la requête réussit.
   * * @private
   */
  private loadOffers(): void {
    this.isLoadingOffers = true;
    this.offersApiError = null;

    this.prospectDataService.getOffers().subscribe({
      next: (offers) => {
        this.allOffers = offers;
        this.filterCoachOffers();
        this.isLoadingOffers = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.allOffers = [];
        this.coachOffers = [];
        this.offersApiError =
          'Impossible de charger les offres pour le moment.';
        this.isLoadingOffers = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Filtre la liste globale des offres pour ne conserver que celles liées à l'identifiant du coach actuellement affiché.
   * * @private
   */
  private filterCoachOffers(): void {
    this.coachOffers = this.allOffers.filter(
      (offer) => offer.coach?.id === this.coach.id,
    );
  }
}