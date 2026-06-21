import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { ProspectDataService } from '../../services/prospect-data.service';
import { environment } from '../../../../../environments/environment';

/**
 * Composant de paiement (Checkout) pour les prospects.
 * * @description
 * Ce composant gère l'étape finale de conversion d'un prospect. Il simule 
 * un processus de paiement sécurisé (avec étapes 3D Secure simulées) et, 
 * en cas de succès, appelle le backend pour créer le contrat.
 * * Une fois le contrat créé, le prospect devient officiellement un "Client". 
 * Le composant déconnecte alors l'utilisateur et le renvoie vers la page de login 
 * pour qu'il se reconnecte avec ses nouveaux droits.
 */
@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './checkout.component.html'
})
export class CheckoutComponent implements OnInit {
  /** Indique si une transaction est actuellement en cours de traitement */
  isProcessing: boolean = false;
  /** Libellé de l'étape de paiement en cours (ex: "Vérification 3D Secure...") */
  paymentStep: string = '';
  /** Ton visuel appliqué au message d'étape ('default' ou 'success') */
  paymentStepTone: 'default' | 'success' = 'default';
  /** Message d'erreur éventuel survenu lors du paiement ou de la création du contrat */
  paymentError: string | null = null;

  /** Identifiant de l'offre (pack ou abonnement) en cours d'achat */
  orderItemId: number = 0;
  /** Nom de l'offre affichée sur le récapitulatif de commande */
  orderLabel: string = 'Pack 10 seances avec Lina';
  /** Prix TTC de l'offre en cours d'achat */
  orderPrice: number = 450;

  /** Modèle du formulaire : Nom du titulaire de la carte (avec données mockées par défaut) */
  cardholderName: string = 'Camille Martin';
  /** Modèle du formulaire : Email de facturation */
  email: string = 'camille.prospect@pulsefit.app';
  /** Modèle du formulaire : Numéro de carte bancaire */
  cardNumber: string = '4242 4242 4242 4242';
  /** Modèle du formulaire : Date d'expiration de la carte */
  expiryDate: string = '12/28';
  /** Modèle du formulaire : Cryptogramme visuel */
  cvc: string = '123';

  /**
   * Constructeur du CheckoutComponent.
   * * @param {Location} location Service Angular pour la navigation dans l'historique du navigateur.
   * @param {Router} router Service de navigation Angular.
   * @param {ProspectDataService} prospectDataService Service gérant l'état local du parcours prospect (panier temporaire).
   * @param {HttpClient} http Client HTTP pour effectuer l'appel de création de contrat.
   */
  constructor(
    private readonly location: Location,
    private readonly router: Router,
    private readonly prospectDataService: ProspectDataService,
    private readonly http: HttpClient
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation.
   * * @description
   * Récupère l'article placé dans le "panier" du prospect via le `ProspectDataService`.
   * Si le panier est vide, redirige automatiquement vers la page de recherche.
   */
  ngOnInit(): void {
    const checkoutItem = this.prospectDataService.getCheckoutItem();

    if (!checkoutItem) {
      this.router.navigate(['/prospect/search']);
      return;
    }

    this.orderItemId = checkoutItem.itemId ?? checkoutItem.id ?? 0;
    this.orderLabel = checkoutItem.itemName ?? checkoutItem.name ?? 'Offre PulseFit';
    this.orderPrice = Number(checkoutItem.price) || 0;
  }

  /**
   * Retourne le prix de la commande formaté en devise française (ex: 450,00).
   * * @returns {string} Le prix formaté.
   */
  get formattedPrice(): string {
    return (this.orderPrice || 0).toFixed(2).replace('.', ',');
  }

  /**
   * Retourne à la page précédente dans l'historique du navigateur.
   */
  goBack(): void {
    this.location.back();
  }

  /**
   * Déclenche le processus de simulation de paiement.
   * * @description
   * Enchaîne plusieurs `setTimeout` pour simuler le parcours d'une passerelle 
   * de paiement réelle (Vérification, 3D Secure, Validation).
   * Appelle ensuite `createContractAndFinalize()` pour entériner l'achat en base.
   * * @param {NgForm} paymentForm Le formulaire de carte bancaire à valider.
   */
  processPayment(paymentForm: NgForm): void {
    if (this.isProcessing || paymentForm.invalid) {
      return;
    }

    this.paymentError = null;
    this.isProcessing = true;
    this.paymentStepTone = 'default';
    this.paymentStep = 'Connexion a la banque...';

    setTimeout(() => {
      this.paymentStep = 'Verification 3D Secure...';
    }, 1500);

    setTimeout(() => {
      this.paymentStep = 'Validation du paiement...';
    }, 3000);

    setTimeout(() => {
      this.createContractAndFinalize();
    }, 4500);
  }

  /**
   * Finalise la conversion du prospect en appelant l'API backend de création de contrats.
   * * @description
   * Envoie le `client_id` (l'utilisateur courant) et l'`item_id` (l'offre) au serveur.
   * En cas de succès, le serveur génère le contrat, la facture et change le rôle du User.
   * * @private
   */
  private createContractAndFinalize(): void {
    const clientId = this.getCurrentUserIdFromToken();
    const itemId = this.orderItemId;

    if (!clientId || itemId <= 0) {
      this.paymentError = 'Impossible de finaliser le paiement : identifiants manquants.';
      this.isProcessing = false;
      this.paymentStep = '';
      return;
    }

    this.http.post(`${environment.apiUrl}/api/contracts`, {
      client_id: clientId,
      item_id: itemId
    }).subscribe({
      next: () => {
        this.paymentStepTone = 'success';
        this.paymentStep = 'Paiement reussi ! Creation de l espace client...';

        setTimeout(() => {
          this.logoutAndRedirectToLogin();
        }, 2000);
      },
      error: (error) => {
        console.error('Impossible de creer le contrat apres paiement', error);
        this.isProcessing = false;
        this.paymentStep = '';
        this.paymentError = 'Le paiement a echoue ou n a pas pu etre valide. Merci de verifier vos informations puis de reessayer.';
      }
    });
  }

  /**
   * Purge la session locale et redirige vers la page de connexion.
   * * @description
   * Appelée après un achat réussi. Puisque le prospect a acheté un contrat, son rôle 
   * en base de données a changé (Prospect -> Client). Il doit se reconnecter pour 
   * obtenir un nouveau jeton JWT contenant ses nouveaux droits.
   * * @private
   */
  private logoutAndRedirectToLogin(): void {
    const keysToRemove = [
      'token',
      'user',
      'userRole',
      'role',
      'user_role',
      'user_role_id',
      'prospect_recent_search',
      'prospect_favorite_coaches',
      'prospect_recent_coaches'
    ];

    keysToRemove.forEach((key) => localStorage.removeItem(key));
    this.isProcessing = false;
    this.router.navigate(['/login']);
  }

  /**
   * Décode le jeton d'authentification pour extraire l'ID du prospect connecté.
   * * @private
   * @returns {number | null} L'identifiant utilisateur ou null si introuvable.
   */
  private getCurrentUserIdFromToken(): number | null {
    const token = localStorage.getItem('token');
    if (!token) {
      return null;
    }

    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));
      const id = Number(payload?.sub ?? payload?.userId ?? payload?.id);
      return Number.isNaN(id) ? null : id;
    } catch {
      return null;
    }
  }
}