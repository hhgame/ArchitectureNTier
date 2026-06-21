import { Router, RouterModule } from '@angular/router';
import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LocalClientAccessService } from '../../../../core/services/local-client-access.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Types de méthodes de paiement supportées par le checkout.
 */
type PaymentMethod = 'apple_pay' | 'google_pay' | 'card';

/**
 * Interface représentant le produit sélectionné pour l'achat.
 */
interface SelectedProduct {
  /** Identifiant unique de l'offre (null si mode fallback/démo) */
  id: number | null;
  /** Nom de l'offre ou du pack */
  name: string;
  /** Nom du coach associé, si applicable */
  coach: string | null;
  /** Description courte ou sous-titre de l'offre */
  subtitle: string | null;
  /** Prix total TTC calculé pour cette offre */
  totalPrice: number;
  /** Type d'item (ex: 'pack_seance', 'abonnement') */
  type: string | null;
  /** Nombre de séances incluses dans le pack (si type pack) */
  sessionCount?: number | null;
  /** Durée en jours de l'abonnement (si type abonnement) */
  durationDays?: number | null;
  /** Indique si le produit affiché est une version par défaut (suite à une erreur de transmission) */
  isFallback?: boolean;
}

/**
 * Composant de paiement (Checkout) pour les clients.
 * * @description
 * Ce composant simule le processus de paiement d'une offre (Abonnement ou Pack).
 * Il récupère les informations de l'offre depuis l'état de navigation (Router state),
 * valide le formulaire de carte bancaire, et enregistre localement l'achat via 
 * le `LocalClientAccessService` avant de rediriger le client vers la boutique avec un message de succès.
 */
@Component({
  selector: 'app-client-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SafeCharsPipe],
  templateUrl: './client-checkout.html',
  styleUrl: './client-checkout.scss',
})
export class ClientCheckoutComponent {
  /** Méthode de paiement actuellement sélectionnée par l'utilisateur */
  selectedPaymentMethod: PaymentMethod = 'card';

  /** Produit en cours d'achat (initialisé avec des valeurs par défaut pour la démo) */
  selectedProduct: SelectedProduct = {
    id: null,
    name: 'Pack 10 séances de coaching',
    coach: 'Thomas Rigaud',
    subtitle: 'Apercu de demonstration du checkout client PulseFit.',
    totalPrice: 550,
    type: 'pack_seance',
    isFallback: true,
  };

  /** Modèle de données pour le formulaire de carte bancaire */
  paymentForm = {
    holderName: '',
    cardNumber: '',
    expiryDate: '',
    cvc: '',
  };

  /** Identifiant du client connecté */
  clientId: number | null = null;
  /** Indicateur d'état de chargement lors de la soumission du paiement */
  isSubmitting = false;
  /** Message de retour utilisateur (succès ou erreur) */
  feedback = '';
  /** Ton visuel du message de retour ('info' ou 'error') */
  feedbackTone: 'info' | 'error' = 'info';

  /**
   * Constructeur du composant ClientCheckoutComponent.
   * * @param router Service de navigation Angular.
   * @param localClientAccessService Service gérant l'enregistrement optimiste (local) des achats.
   * @param cdr Service forçant la détection des changements d'Angular.
   */
  constructor(
    private readonly router: Router,
    private readonly localClientAccessService: LocalClientAccessService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation.
   * Récupère l'ID du client et tente de charger le produit transmis depuis la boutique.
   */
  ngOnInit() {
    this.clientId = this.getCurrentUserId();
    this.loadSelectedProduct();

    if (!this.clientId) {
      this.feedback =
        "Impossible d'identifier votre compte client pour finaliser ce paiement.";
      this.feedbackTone = 'error';
    }
  }

  /**
   * Indique si la méthode de paiement par carte bancaire est sélectionnée.
   * * @returns {boolean} True si 'card' est sélectionné.
   */
  get isCardSelected() {
    return this.selectedPaymentMethod === 'card';
  }

  /**
   * Retourne le prix total formaté avec les séparateurs appropriés (ex: 550,00).
   * * @returns {string} Le prix formaté.
   */
  get formattedPrice() {
    return this.formatPrice(this.selectedProduct.totalPrice);
  }

  /**
   * Évalue si le formulaire est valide et prêt à être soumis.
   * * @returns {boolean} True si toutes les conditions de soumission sont réunies.
   */
  get canSubmit() {
    if (this.isSubmitting || !this.clientId || !this.selectedProduct.id) {
      return false;
    }

    if (!this.isCardSelected) {
      return true;
    }

    return Boolean(
      this.paymentForm.holderName.trim() &&
        this.paymentForm.cardNumber.trim() &&
        this.paymentForm.expiryDate.trim() &&
        this.paymentForm.cvc.trim(),
    );
  }

  /**
   * Change la méthode de paiement active.
   * * @param {PaymentMethod} method La nouvelle méthode de paiement sélectionnée.
   */
  selectPaymentMethod(method: PaymentMethod) {
    this.selectedPaymentMethod = method;
    this.cdr.markForCheck();
  }

  /**
   * Formate le numéro de carte de crédit au fur et à mesure de la saisie (groupes de 4 chiffres).
   * * @param {string} value La valeur brute saisie dans le champ.
   */
  onCardNumberChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    const groups = digits.match(/.{1,4}/g) ?? [];
    this.paymentForm.cardNumber = groups.join(' ');
  }

  /**
   * Formate la date d'expiration au format MM/AA.
   * * @param {string} value La valeur brute saisie.
   */
  onExpiryDateChange(value: string) {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) {
      this.paymentForm.expiryDate = digits;
      return;
    }

    this.paymentForm.expiryDate = `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  /**
   * Formate le cryptogramme visuel (CVC) pour ne conserver que les 4 premiers chiffres.
   * * @param {string} value La valeur brute saisie.
   */
  onCvcChange(value: string) {
    this.paymentForm.cvc = value.replace(/\D/g, '').slice(0, 4);
  }

  /**
   * Déclenche le processus de paiement.
   * Vérifie la validité des données, enregistre l'achat via le service local
   * et redirige vers la boutique en cas de succès avec un message de confirmation.
   */
  payNow() {
    if (!this.clientId) {
      this.feedback =
        "Impossible d'identifier votre compte client pour finaliser ce paiement.";
      this.feedbackTone = 'error';
      this.cdr.markForCheck();
      return;
    }

    if (!this.selectedProduct.id) {
      this.feedback = "Aucun produit reel n'a ete transmis depuis la boutique.";
      this.feedbackTone = 'error';
      this.cdr.markForCheck();
      return;
    }

    if (!this.canSubmit) {
      this.feedback =
        'Veuillez completer les informations de paiement avant de confirmer.';
      this.feedbackTone = 'error';
      this.cdr.markForCheck();
      return;
    }

    this.isSubmitting = true;
    this.feedback = '';
    this.cdr.markForCheck();

    try {
      this.localClientAccessService.addPurchasedOffer(
        this.clientId,
        this.selectedProduct,
      );

      this.isSubmitting = false;
      this.router.navigate(['/client/boutique'], {
        state: {
          checkoutFeedback: `Paiement pris en compte pour ${this.selectedProduct.name}. Votre offre est maintenant disponible dans votre espace client.`,
        },
      });
    } catch {
      this.isSubmitting = false;
      this.feedback =
        "Le paiement local n'a pas pu être enregistré pour le moment.";
      this.feedbackTone = 'error';
      this.cdr.markForCheck();
    }
  }

  /**
   * Tente de récupérer les informations du produit transmises via l'état de navigation du Router.
   * Applique les données trouvées ou affiche un avertissement si un fallback est utilisé.
   * * @private
   */
  private loadSelectedProduct() {
    const navigationState =
      this.router.getCurrentNavigation()?.extras?.state?.['selectedProduct'];
    const historyState = history.state?.selectedProduct;
    const rawProduct = navigationState ?? historyState;

    if (!rawProduct) {
      this.feedback =
        "Aucun produit n'a été transmis. Affichage de l'apercu par défaut.";
      this.feedbackTone = 'info';
      this.selectedProduct = { ...this.selectedProduct, isFallback: true };
      return;
    }

    this.selectedProduct = this.normalizeSelectedProduct(rawProduct);
  }

  /**
   * Normalise les données hétérogènes d'un produit en une structure `SelectedProduct` stricte.
   * * @private
   * @param {any} product L'objet produit brut récupéré depuis le state.
   * @returns {SelectedProduct} Le produit formaté.
   */
  private normalizeSelectedProduct(product: any): SelectedProduct {
    const totalPrice = Number(product?.totalPrice ?? product?.price ?? 550) || 550;
    const coach = this.resolveCoach(product);
    const subtitle = this.resolveSubtitle(product, coach);
    const parsedId = Number(product?.id);

    return {
      id: Number.isFinite(parsedId) ? parsedId : null,
      name: String(product?.name ?? 'Pack 10 séances de coaching'),
      coach,
      subtitle,
      totalPrice,
      type: product?.type ?? product?.type_item ?? null,
      sessionCount:
        Number(product?.sessionCount ?? product?.session_count ?? 0) || 0,
      durationDays:
        Number(product?.durationDays ?? product?.duree_jours ?? 0) || 0,
      isFallback: false,
    };
  }

  /**
   * Extrait et formate le nom du coach à partir des données brutes du produit.
   * * @private
   * @param {any} product L'objet produit.
   * @returns {string | null} Le nom complet du coach ou null.
   */
  private resolveCoach(product: any) {
    if (typeof product?.coach === 'string' && product.coach.trim()) {
      return product.coach.trim();
    }

    if (product?.coach && typeof product.coach === 'object') {
      const fullName = `${product.coach.prenom ?? ''} ${
        product.coach.nom ?? ''
      }`.trim();
      if (fullName) {
        return fullName;
      }
    }

    return product?.coachName?.trim() || null;
  }

  /**
   * Extrait le sous-titre ou la description de l'offre pour affichage sur le reçu.
   * * @private
   * @param {any} product L'objet produit.
   * @param {string | null} coach Le nom du coach (pour éviter les doublons avec la description).
   * @returns {string | null} Le sous-titre de l'offre.
   */
  private resolveSubtitle(product: any, coach: string | null) {
    const subtitle = String(product?.subtitle ?? '').trim();
    if (subtitle) {
      return subtitle;
    }

    const description = String(product?.description ?? '').trim();
    return description && description !== coach ? description : null;
  }

  /**
   * Utilitaire privé pour formater une valeur numérique en prix FR (ex: 1 234,50).
   * * @private
   * @param {number} value Le prix à formater.
   * @returns {string} Le prix sous forme de chaîne formatée.
   */
  private formatPrice(value: number) {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);
  }

  /**
   * Récupère de façon sécurisée l'ID de l'utilisateur en cours à partir du token JWT.
   * * @private
   * @returns {number | null} L'ID de l'utilisateur, ou null s'il n'est pas connecté.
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