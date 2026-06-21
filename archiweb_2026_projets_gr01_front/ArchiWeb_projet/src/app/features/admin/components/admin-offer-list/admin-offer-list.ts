import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OfferService } from '../../../../core/services/RequetesServices/offer.service';
import { Offer } from '../../../../core/models/offer.model';

/**
 * Composant de gestion avancée du catalogue d'offres (Espace Administrateur).
 * * @description
 * Fournit une interface CRUD (Création, Lecture, Mise à jour, Suppression) complète 
 * pour gérer les prestations PulseFit (Packs de séances, Abonnements, etc.).
 * Incorpore un correcteur automatique d'encodage pour les caractères spéciaux (UTF-8).
 */
@Component({
  selector: 'app-admin-offer-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-offer-list.html',
  styleUrl: './admin-offer-list.scss'
})
export class AdminOfferList implements OnInit {
  
  /** * Liste complète des offres récupérées depuis la base de données, nettoyées et formatées.
   * @type {Offer[]} 
   */
  offers: Offer[] = [];

  /** * Indicateur de chargement affichant un état d'attente pendant les appels réseau.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle la visibilité de la modale d'édition ou de création d'une offre.
   * @type {boolean} 
   */
  isModalOpen: boolean = false;

  /** * Modèle de données stockant l'offre actuellement en cours d'édition (ou les valeurs par défaut pour une création).
   * @type {Partial<Offer>} 
   */
  currentOffer: Partial<Offer> = {};

  /**
   * Constructeur du composant AdminOfferList.
   * * @param {OfferService} offerService Service gérant les appels API liés au catalogue d'offres.
   * @param {ChangeDetectorRef} cdr Service Angular permettant de forcer la détection des changements de la vue.
   */
  constructor(
    private offerService: OfferService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Déclenche le chargement du catalogue d'offres.
   */
  ngOnInit(): void {
    this.loadOffers();
  }

  /**
   * Charge la liste de toutes les offres depuis l'API.
   * Applique automatiquement une réparation des erreurs d'encodage UTF-8 
   * (ex: "Ã©" redevient "é") sur les titres et les descriptions avant l'affichage.
   * @returns {void}
   */
  loadOffers(): void {
    this.loading = true;
    this.offerService.getAllAdmin().subscribe({
      next: (data) => {
        // Correction automatique de l'encodage lors de la réception
        this.offers = data.map(o => ({
          ...o,
          name: this.decodeUtf8(o.name),
          description: this.decodeUtf8(o.description)
        }));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });
  }

  /**
   * Ouvre l'interface (Modale) pour créer une nouvelle offre ou modifier une offre existante.
   * * @param {Offer} [offer] (Optionnel) Les données de l'offre à éditer. Si non fourni, initialise une structure vide par défaut.
   * @returns {void}
   */
  openModal(offer?: Offer): void {
    this.currentOffer = offer ? { ...offer } : {
      name: '',
      type_item: 'pack_seance',
      price: 0,
      taux_tva: 20,
      is_active: true,
      session_count: 0,
      duree_jours: 0
    };
    this.isModalOpen = true;
  }

  /**
   * Sauvegarde les modifications de l'offre via l'API.
   * Gère intelligemment la mise à jour (PATCH) si un ID est présent, ou la création (POST) sinon.
   * Applique un typage strict (`Number()`, `Boolean()`) sur le payload pour éviter 
   * les erreurs de validation (400 Bad Request) côté backend (NestJS).
   * @returns {void}
   */
  saveOffer(): void {
    if (!this.currentOffer) return;

    // On prépare un objet PROPRE et strictement typé pour le DTO du backend
    const payload = {
      name: this.currentOffer.name,
      description: this.currentOffer.description,
      type_item: this.currentOffer.type_item,
      price: Number(this.currentOffer.price),
      taux_tva: Number(this.currentOffer.taux_tva || 20),
      session_count: Number(this.currentOffer.session_count || 0),
      duree_jours: Number(this.currentOffer.duree_jours || 0),
      is_active: Boolean(this.currentOffer.is_active)
    };

    const request = this.currentOffer.id 
      ? this.offerService.updateAdmin(this.currentOffer.id, payload)
      : this.offerService.create(payload);

    request.subscribe({
      next: () => {
        this.isModalOpen = false;
        this.loadOffers();
        alert('Succès !');
      },
      error: (err) => {
        // Affichage des détails de l'erreur 400 dans la console pour le débogage
        console.error('Détails des erreurs de validation :', err.error.message);
        alert('Erreur : ' + (err.error.message || 'Validation échouée'));
      }
    });
  }

  /**
   * Tente de supprimer définitivement une offre du catalogue après confirmation de l'administrateur.
   * Bloque la suppression et affiche une alerte si l'offre est déjà liée à des contrats clients existants.
   * * @param {Event} event L'événement JavaScript natif de clic (stoppe la propagation).
   * @param {number} id L'identifiant technique de l'offre à supprimer.
   * @returns {void}
   */
  deleteOffer(event: Event, id: number): void {
    event.stopPropagation();
    if (confirm('⚠️ Voulez-vous vraiment supprimer définitivement cette prestation ?')) {
      this.offerService.delete(id).subscribe({
        next: () => {
          this.loadOffers();
          alert('Offre supprimée avec succès.');
        },
        error: () => alert('Erreur : Impossible de supprimer une offre liée à des contrats actifs.')
      });
    }
  }

  /**
   * Utilitaire privé pour décoder les chaînes de caractères UTF-8 mal formatées
   * lors du transit réseau depuis la base de données.
   * * @private
   * @param {string | undefined} str La chaîne de caractères à décoder.
   * @returns {string} La chaîne décodée correctement, ou la chaîne originale en cas d'erreur.
   */
  private decodeUtf8(str: string): string {
    if (!str) return '';
    try {
      return decodeURIComponent(escape(str));
    } catch {
      return str;
    }
  }

  /**
   * Convertit l'énumération technique du type d'offre en un libellé textuel propre 
   * pour l'affichage dans l'interface utilisateur.
   * * @param {string} type La valeur technique du type (ex: 'pack_seance').
   * @returns {string} Le libellé lisible correspondant (ex: 'Pack Séances').
   */
  getLabel(type: string): string {
    const labels: any = { 
      'pack_seance': 'Pack Séances', 
      'abonnement': 'Abonnement',
      'produit_physique': 'Produit Physique',
      'programme_digital': 'Programme Digital'
    };
    return labels[type] || type;
  }
}