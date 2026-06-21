import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ProspectDataService, ProspectOffer } from '../../services/prospect-data.service';

/**
 * Composant affichant la liste globale des offres pour un prospect.
 * * @description
 * Ce composant récupère et affiche toutes les offres (abonnements ou packs de séances) 
 * disponibles sur la plateforme. Il permet au prospect de parcourir les offres 
 * et de sélectionner celle qui l'intéresse pour passer au paiement (checkout).
 */
@Component({
  selector: 'app-prospect-offres',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './prospect-offres.component.html',
})
export class ProspectOffresComponent implements OnInit {
  /** Tableau contenant la liste des offres récupérées depuis l'API */
  offers: ProspectOffer[] = [];
  /** Indicateur d'état de chargement des offres */
  isLoading = true;
  /** Message d'erreur éventuel en cas d'échec de la récupération des offres */
  offersApiError: string | null = null;

  /**
   * Constructeur du composant ProspectOffresComponent.
   * * @param {Location} location Service permettant d'interagir avec l'historique du navigateur (pour le bouton retour).
   * @param {ProspectDataService} prospectDataService Service gérant la récupération des offres et l'état du panier.
   * @param {Router} router Service de navigation d'Angular.
   */
  constructor(
    private readonly location: Location,
    private readonly prospectDataService: ProspectDataService,
    private readonly router: Router,
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation du composant.
   * Déclenche le chargement immédiat de la liste des offres.
   */
  ngOnInit(): void {
    this.loadOffers();
  }

  /**
   * Récupère la liste globale des offres depuis l'API via le service de données.
   * * @description
   * Gère intelligemment l'état de chargement en vérifiant si les données sont 
   * déjà en cache dans le service pour éviter un clignotement de l'interface.
   */
  loadOffers(): void {
    this.isLoading = !this.prospectDataService.hasCachedOffers();
    this.offersApiError = null;

    this.prospectDataService.getOffers().subscribe({
      next: (offers) => {
        this.offers = offers;
        this.isLoading = false;
      },
      error: () => {
        this.offers = [];
        this.offersApiError =
          'Nous ne pouvons pas afficher les offres pour le moment. Merci de reessayer dans quelques instants.';
        this.isLoading = false;
      },
    });
  }

  /**
   * Fonction de suivi (trackBy) utilisée pour optimiser le rendu des listes (ngFor / @for).
   * * @param {number} _index L'index de l'élément dans le tableau.
   * @param {ProspectOffer} offer L'objet offre courant.
   * @returns {number} L'identifiant unique de l'offre.
   */
  trackOfferById(_index: number, offer: ProspectOffer): number {
    return offer.id;
  }

  /**
   * Enregistre l'offre sélectionnée dans le panier local et redirige le prospect 
   * vers la page de validation de commande (checkout).
   * * @param {ProspectOffer} offer L'offre (pack/abonnement) choisie par le prospect.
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
   * Formate et retourne le nom du coach associé à l'offre.
   * * @param {ProspectOffer} offer L'offre évaluée.
   * @returns {string} Le nom du coach, ou un libellé par défaut si l'offre est générique.
   */
  getCoachLabel(offer: ProspectOffer): string {
    if (!offer.coach || !offer.coach.id) {
      return 'Offre generale';
    }

    return offer.coach.name?.trim() || 'Coach PulseFit';
  }
}