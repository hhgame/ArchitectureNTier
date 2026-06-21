import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router'; 
import { Offer } from '../../../../core/models/offer.model';
import { OfferService } from '../../../../core/services/RequetesServices/offer.service';

/**
 * Composant de gestion du catalogue des offres.
 * * @description
 * Ce composant affiche la liste des offres disponibles (abonnements, packs de séances, etc.).
 * Il permet de visualiser les détails de chaque offre et sert de point d'entrée pour la création
 * ou le rafraîchissement des données via le service {@link OfferService}.
 */
@Component({
  selector: 'app-offer-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './offer-list.component.html',
  styleUrl: './offer-list.component.scss'
})
export class OfferListComponent implements OnInit {
  
  /**
   * Liste des offres récupérées depuis le backend.
   */
  offers: Offer[] = [];

  /**
   * Indicateur d'état de chargement pour l'affichage d'un spinner ou d'un message d'attente.
   */
  loading: boolean = false;

  /**
   * Stocke le message d'erreur en cas d'échec de la requête API.
   */
  error: string | null = null;

  /**
   * Constructeur du composant.
   * * @param offerService Service de gestion des requêtes liées aux offres.
   * @param router Service de routage pour la navigation.
   * @param cdr Service de détection de changements pour forcer la mise à jour de la vue.
   */
  constructor(
    private offerService: OfferService, 
    private router: Router, 
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Cycle de vie initial : déclenche le chargement des offres dès le montage du composant.
   */
  ngOnInit(): void {
    this.loadOffers();
  }

  /**
   * Récupère la liste des offres en communiquant avec le backend.
   * * @description
   * Utilise le service `OfferService` pour effectuer un appel GET. 
   * Gère la mise à jour des états `loading` et `error`.
   * Appelle `cdr.detectChanges()` pour assurer la réactivité de l'UI.
   * * @returns {void}
   */
  loadOffers(): void {
    this.loading = true;
    this.error = null;

    this.offerService.getAll().subscribe({
      next: (data: Offer[]) => {
        this.offers = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = "Impossible de charger les offres. Vérifiez votre connexion.";
        this.loading = false;
        console.error('Erreur API:', err);
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Déclenche manuellement un rafraîchissement des données de la liste.
   */
  refresh(): void {
    this.loadOffers();
  }

  /**
   * Méthode destinée à initier le processus de création d'une nouvelle offre.
   * (Logique à implémenter selon le workflow de l'application).
   */
  onCreate() {
    // Implémentation future ou navigation vers un formulaire
  }
}