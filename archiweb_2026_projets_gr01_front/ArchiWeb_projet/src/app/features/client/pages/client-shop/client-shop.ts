import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of, timeout } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { OfferService } from '../../../../core/services/RequetesServices/offer.service';
import { Offer } from '../../../../core/models/offer.model';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant Boutique Client (Shop).
 * * @description
 * Ce composant gère l'affichage du catalogue des offres (abonnements et packs de séances)
 * et de l'historique des factures du client.
 * * ### Fonctionnalités clés :
 * 1. **Catalogue d'offres** : Récupère et affiche les services disponibles à l'achat.
 * 2. **Facturation** : Liste les factures passées associées au client connecté.
 * 3. **Processus d'achat** : Calcule le prix TTC et redirige l'utilisateur vers le module de checkout
 * en transmettant les données du produit via l'état de navigation (`Router state`).
 * 4. **Feedback de transaction** : Récupère et affiche les messages de succès provenant du checkout 
 * (ex: "Paiement confirmé") via l'API `history.state`.
 */
@Component({
  selector: 'app-client-shop',
  standalone: true,
  imports: [CommonModule, SafeCharsPipe],
  templateUrl: './client-shop.html',
  styleUrl: './client-shop.scss',
})
export class ClientShopComponent {
  /** État de chargement global de la page */
  loading = true;
  /** Message d'information ou d'erreur affiché à l'utilisateur */
  feedback = '';
  /** Liste des offres disponibles récupérées depuis le backend */
  offers: Offer[] = [];
  /** Historique des factures du client */
  invoices: any[] = [];
  /** Identifiant unique du client extrait du token JWT */
  clientId: number | null = null;

  constructor(
    private offerService: OfferService,
    private contractBillingService: ContractBillingService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef
  ) {}

  /**
   * Initialisation du composant.
   * * @description
   * 1. Identifie l'utilisateur via le token.
   * 2. Vérifie s'il existe un message de retour d'un achat précédent.
   * 3. Lance les appels parallèles pour récupérer les offres et les factures.
   */
  ngOnInit() {
    this.clientId = this.getCurrentUserId();
    this.restoreCheckoutFeedback();
    
    let requestFailed = false;

    // Définition de la requête des factures (si client identifié)
    const invoices$ = this.clientId
      ? this.contractBillingService.getClientInvoices(this.clientId).pipe(
          timeout(10000),
          catchError(() => {
            requestFailed = true;
            return of([]);
          }),
        )
      : of([]);

    // Exécution parallèle des requêtes pour optimiser le temps de chargement
    forkJoin({
      offers: this.offerService.getAll().pipe(
        timeout(10000),
        catchError(() => {
          requestFailed = true;
          return of([]);
        }),
      ),
      invoices: invoices$,
    }).subscribe(({ offers, invoices }) => {
      this.offers = Array.isArray(offers) ? offers : [];
      this.invoices = Array.isArray(invoices) ? invoices : [];
      this.loading = false;

      if (requestFailed) {
        this.feedback =
          "Le backend ne répond pas correctement pour la boutique. Verifiez que l'API tourne bien sur le port 3000.";
      }

      this.cdr.markForCheck();
    });
  }

  /**
   * Initie le processus d'achat pour une offre sélectionnée.
   * * @description
   * Calcule le prix TTC et redirige vers `/client/checkout` en passant l'objet 
   * produit dans le `state` de la navigation.
   * * @param {Offer} offer L'offre choisie par le client.
   */
  buy(offer: Offer) {
    if (!this.clientId) {
      this.feedback = 'Impossible de retrouver votre compte client.';
      this.cdr.markForCheck();
      return;
    }

    this.router.navigate(['/client/checkout'], {
      state: {
        selectedProduct: {
          id: offer.id,
          name: offer.name,
          coach: this.getOfferCoachLabel(offer),
          subtitle: offer.description || null,
          totalPrice: this.computeVatIncludedPrice(offer.price, offer.taux_tva),
          type: offer.type_item,
          sessionCount: offer.session_count ?? 0,
          durationDays: offer.duree_jours ?? 0,
        },
      },
    });
  }

  /**
   * Calcule le prix Toutes Taxes Comprises (TTC).
   * * @param {number} price Prix Hors Taxes (HT).
   * @param {number} vatRate Taux de TVA en pourcentage (ex: 20).
   * @returns {number} Le montant total TTC.
   */
  computeVatIncludedPrice(price: number, vatRate: number) {
    const safePrice = Number(price) || 0;
    const safeVat = Number(vatRate) || 0;
    return safePrice * (1 + safeVat / 100);
  }

  displayText(value: unknown, fallback = '') {
    const raw = String(value ?? '').trim();
    if (!raw) {
      return fallback;
    }

    return this.repairEncoding(raw);
  }

  /**
   * Récupère les messages de succès provenant du module de paiement.
   * * @description
   * Si un message est présent dans l'historique de navigation, il est affiché 
   * puis supprimé de l'état pour éviter qu'il ne réapparaisse au rafraîchissement.
   * @private
   */
  private restoreCheckoutFeedback() {
    const navigationFeedback =
      this.router.getCurrentNavigation()?.extras?.state?.['checkoutFeedback'];
    const historyFeedback = history.state?.checkoutFeedback;
    const checkoutFeedback = navigationFeedback ?? historyFeedback;

    if (typeof checkoutFeedback !== 'string' || !checkoutFeedback.trim()) {
      return;
    }

    this.feedback = checkoutFeedback;

    // Nettoyage de l'état history pour ne pas réafficher le message en boucle
    const nextState = { ...history.state };
    delete nextState.checkoutFeedback;
    history.replaceState(nextState, '');
  }

  /**
   * Formate le nom complet du coach associé à une offre.
   * @private
   */
  private getOfferCoachLabel(offer: Offer) {
    const firstName = String(offer.coach?.prenom ?? '').trim();
    const lastName = String(offer.coach?.nom ?? '').trim();
    const fullName = `${firstName} ${lastName}`.trim();

    return fullName || null;
  }

  private repairEncoding(value: string) {
    if (!value.includes('\u00C3') && !value.includes('\u00C2')) {
      return value;
    }

    try {
      const bytes = Uint8Array.from(
        Array.from(value).map((char) => char.charCodeAt(0) & 0xff),
      );
      const decoded = new TextDecoder('utf-8').decode(bytes);
      return decoded.includes('\uFFFD') ? value : decoded;
    } catch {
      return value;
    }
  }

  /**
   * Extrait l'ID de l'utilisateur à partir du décodage du jeton JWT présent dans le stockage local.
   * @private
   */
  private getCurrentUserId() {
    const token =
      localStorage.getItem('access_token') || localStorage.getItem('token');

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Number(payload.userId ?? payload.user_id ?? payload.sub ?? payload.id);
    } catch {
      return null;
    }
  }
}
