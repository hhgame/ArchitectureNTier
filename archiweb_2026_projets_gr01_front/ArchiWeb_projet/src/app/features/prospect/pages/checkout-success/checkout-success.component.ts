import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { retry } from 'rxjs';
import { ProspectDataService } from '../../services/prospect-data.service';

/**
 * Composant de confirmation de succès après un paiement (Checkout Success).
 * * @description
 * Ce composant gère l'étape post-paiement d'un prospect. Il récupère les paramètres de la commande,
 * déclenche la création effective du contrat via l'API, puis force la déconnexion de l'utilisateur.
 * Cette déconnexion est indispensable car le rôle de l'utilisateur en base de données vient 
 * d'évoluer (de Prospect vers Client) et il doit récupérer un nouveau token JWT.
 */
@Component({
  selector: 'app-checkout-success',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './checkout-success.component.html'
})
export class CheckoutSuccessComponent implements OnInit {
  /** Libellé de l'offre ou du pack acheté. Par défaut : 'Votre commande PulseFit'. */
  itemLabel: string = 'Votre commande PulseFit';
  /** Montant total de la transaction. Par défaut : 450. */
  amount: number = 450;
  /** Message d'erreur affiché si la création du contrat échoue après le paiement. */
  contractProcessingError: string | null = null;
  /** Identifiant unique de l'offre souscrite. */
  private itemId: number | null = null;

  /**
   * Constructeur du CheckoutSuccessComponent.
   * * @description
   * Initialise le composant et s'abonne aux paramètres de l'URL pour récupérer 
   * les détails de la commande (nom de l'offre, prix, ID de l'offre).
   * * @param {ActivatedRoute} route Service fournissant l'accès aux paramètres de l'URL active.
   * @param {Router} router Service de navigation Angular.
   * @param {ProspectDataService} prospectDataService Service gérant l'état local du prospect.
   */
  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly prospectDataService: ProspectDataService
  ) {
    this.route.queryParamMap.subscribe((params) => {
      const item = params.get('item');
      const price = Number(params.get('price'));
      const itemId = Number(params.get('itemId'));

      if (item) {
        this.itemLabel = item;
      }

      if (!Number.isNaN(price) && price > 0) {
        this.amount = price;
      }

      if (!Number.isNaN(itemId) && itemId > 0) {
        this.itemId = itemId;
      }
    });
  }

  /**
   * Hook de cycle de vie appelé à l'initialisation.
   * * @description
   * Vérifie si l'identifiant de l'offre est manquant et tente de le récupérer depuis le panier local.
   * Déclenche ensuite automatiquement la tentative de création du contrat.
   */
  ngOnInit(): void {
    const checkoutItem = this.prospectDataService.getCheckoutItem();
    if (!this.itemId && checkoutItem?.itemId) {
      this.itemId = checkoutItem.itemId;
    }

    this.createContractAndForceRelogin();
  }

  /**
   * Formate le montant total de la commande pour l'affichage (ex: 450,00).
   * * @returns {string} Le montant formaté avec une virgule.
   */
  get formattedAmount(): string {
    return this.amount.toFixed(2).replace('.', ',');
  }

  /**
   * Déclenche la création du contrat et force la reconnexion de l'utilisateur.
   * * @description
   * Récupère l'ID du client depuis le token JWT, puis appelle le service pour créer le contrat.
   * En cas de succès, une alerte s'affiche, la session locale est vidée, et l'utilisateur est
   * redirigé vers la page de connexion pour rafraîchir ses droits.
   * * @private
   */
  private createContractAndForceRelogin(): void {
    const clientId = this.getCurrentUserIdFromToken();
    const itemId = this.itemId;

    if (!clientId || !itemId) {
      this.contractProcessingError = 'Impossible de finaliser automatiquement le contrat. Merci de vous reconnecter pour reessayer.';
      return;
    }

    this.prospectDataService.createContract(clientId, itemId).pipe(
      retry(1) // Tente une deuxième fois en cas d'échec réseau éphémère
    ).subscribe({
      next: () => {
        alert('Félicitations ! Votre contrat est validé. Vous êtes maintenant un Client VIP. Veuillez vous reconnecter pour accéder à votre nouvel espace.');
        this.clearSessionData();
        this.router.navigate(['/login']);
      },
      error: () => {
        this.contractProcessingError = 'Le paiement est valide mais la creation du contrat a echoue. Merci de vous reconnecter puis de contacter le support si besoin.';
      }
    });
  }

  /**
   * Nettoie intégralement les données de session du navigateur (localStorage).
   * * @description
   * Supprime le token JWT, le rôle, ainsi que toutes les données temporaires 
   * liées au parcours du prospect (recherches récentes, favoris).
   * * @private
   */
  private clearSessionData(): void {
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
  }

  /**
   * Décode le jeton d'authentification pour extraire l'ID du prospect connecté.
   * * @private
   * @returns {number | null} L'identifiant de l'utilisateur ou null si introuvable/invalide.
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