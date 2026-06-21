import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize, timeout } from 'rxjs';
import { Auth } from '../../../../core/services/auth.service';

/**
 * Composant de gestion de la connexion (Login).
 * * @description
 * Ce composant permet aux utilisateurs de s'authentifier sur la plateforme ArchiWeb.
 * Il gère le formulaire de saisie, la communication avec le service d'authentification,
 * le stockage du jeton JWT et la redirection automatique vers l'espace dédié selon le rôle.
 * * ### Fonctionnalités clés :
 * 1. **Remplissage automatique** : Récupère l'email/password via les QueryParams (utile après une redirection d'inscription).
 * 2. **Sécurité** : Stocke l' `access_token` dans le localStorage pour les intercepteurs.
 * 3. **Routage Dynamique** : Analyse le Payload du JWT pour rediriger vers `/admin`, `/coach`, `/client`, etc.
 * 4. **Gestion d'erreurs** : Traite spécifiquement les Timeouts, les erreurs réseau (Docker) et les erreurs 401.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  /** Email saisi dans le formulaire */
  email = '';
  /** Mot de passe saisi dans le formulaire */
  password = '';
  /** Message d'erreur à afficher en cas d'échec */
  error = '';
  /** État de chargement pendant la requête vers l'API */
  loading = false;
  /** État de visibilité du mot de passe (masqué/affiché) */
  showPassword = false;

  constructor(
    private auth: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute
  ) {}

  /**
   * Initialisation du composant.
   * S'abonne aux paramètres de l'URL pour pré-remplir le formulaire si nécessaire.
   */
  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      if (params['email']) {
        this.email = params['email'];
      }
      if (params['password']) {
        this.password = params['password'];
      }
    });
  }

  /**
   * Exécute la tentative de connexion.
   * * @description
   * - Envoie les identifiants au service `Auth`.
   * - Définit un timeout de 10 secondes pour éviter les attentes infinies.
   * - Stocke le token et redirige l'utilisateur vers son dashboard spécifique.
   */
  login() {
    this.loading = true;
    this.error = '';

    this.auth
      .login(this.email, this.password)
      .pipe(
        timeout(10000),
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
      next: (res) => {
        /** Sauvegarde du token pour authentifier les futures requêtes API */
        localStorage.setItem('token', res.access_token);
        localStorage.setItem('access_token', res.access_token);

        try {
          /** Décodage à la volée du JWT pour lire les revendications de rôle */
          const payloadBase64 = res.access_token.split('.')[1];
          const decodedToken = JSON.parse(atob(payloadBase64));
          const userRole = decodedToken.role_id || decodedToken.role;
          
          /** Calcul de la route de destination basée sur le rôle */
          const targetRoute = this.getRouteForRole(userRole);

          this.router
            .navigate([targetRoute])
            .catch(() => {
              this.error = 'Navigation impossible. Veuillez reessayer.';
            });
        } catch (error) {
          console.error('Erreur lors du decodage du token', error);
          this.router.navigate(['/client/dashboard']);
        }
      },
      error: (err) => {
        /** Gestion granulaire des messages d'erreur selon le type de panne */
        if (err?.status === 0) {
          this.error = "L'API ne repond pas. Verifie que le backend Docker tourne sur le port 3000.";
        } else if (err?.name === 'TimeoutError') {
          this.error = "Le serveur met trop de temps a repondre. Reessaie apres avoir redemarre l'API.";
        } else if (err?.status === 401) {
          this.error = 'Email ou mot de passe incorrect';
        } else {
          this.error = err?.error?.message ?? 'Erreur serveur lors de la connexion';
        }
      },
    });
  }

  /** Bascule l'affichage du champ mot de passe entre 'password' et 'text' */
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Détermine l'URL de redirection en fonction du rôle utilisateur.
   * @private
   * @param {unknown} userRole L'identifiant ou le nom du rôle.
   * @returns {string} Le chemin de la route Angular cible.
   */
  private getRouteForRole(userRole: unknown): string {
    const roleAsString = String(userRole).trim().toUpperCase();
    const roleAsNumber = Number(roleAsString);

    if (roleAsNumber === 1 || roleAsString === 'ADMIN') {
      return '/admin';
    }
    if (roleAsNumber === 2 || roleAsString === 'COACH') {
      return '/coach';
    }
    if (roleAsNumber === 3 || roleAsString === 'CLIENT') {
      return '/client/dashboard';
    }
    if (roleAsNumber === 4 || roleAsString === 'PROSPECT') {
      return '/prospect';
    }
    if (roleAsNumber === 5 || roleAsString === 'RESPONSABLE') {
      return '/responsable';
    }

    return '/login';
  }
}