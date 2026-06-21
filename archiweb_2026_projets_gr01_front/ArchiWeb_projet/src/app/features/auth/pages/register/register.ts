import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

/**
 * Composant de gestion de l'inscription (Register).
 * * @description
 * Ce composant permet aux nouveaux utilisateurs de créer un compte sur ArchiWeb.
 * Par défaut, tout nouvel inscrit via ce formulaire reçoit le **role_id: 4** (Prospect).
 * * ### Fonctionnalités clés :
 * 1. **Collecte de données** : Gère les informations personnelles, le niveau sportif et les objectifs.
 * 2. **Validation Client** : Vérifie la présence des champs obligatoires, la longueur du mot de passe et la correspondance des saisies.
 * 3. **Payload spécifique** : Formate les données pour correspondre aux attentes du endpoint `/api/clients` de NestJS.
 * 4. **Gestion de succès** : Affiche un message de confirmation avant de rediriger l'utilisateur.
 */
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class RegisterComponent {
  /** * Modèle de données lié au formulaire d'inscription.
   * Inclut les informations d'authentification et les préférences sportives.
   */
  form = {
    email: '',
    password: '',
    confirmPassword: '',
    prenom: '',
    nom: '',
    telephone: '',
    niveau_sportif: 'debutant',
    objectifs: '',
  };

  /** État du chargement de la requête HTTP */
  loading = false;
  /** Message d'erreur à afficher en cas de validation échouée ou de refus de l'API */
  error = '';
  /** Indicateur de succès après une inscription réussie */
  isSuccess = false;

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  /**
   * Soumet les données d'inscription au backend.
   * * @description
   * - Effectue une première validation des données en local (password, champs vides).
   * - Prépare l'objet `payload` en forçant le rôle à 4 (Prospect).
   * - Envoie une requête POST vers le endpoint de création de clients.
   */
  submit() {
    this.error = '';

    // Validation des champs obligatoires
    if (!this.form.email || !this.form.prenom || !this.form.nom || !this.form.password) {
      this.error = 'Veuillez remplir tous les champs obligatoires.';
      return;
    }

    // Sécurité minimale du mot de passe
    if (this.form.password.length < 8) {
      this.error = 'Le mot de passe doit contenir au moins 8 caracteres.';
      return;
    }

    // Vérification de la double saisie du mot de passe
    if (this.form.password !== this.form.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.loading = true;

    /** * Construction du payload pour l'API.
     * Note : role_id 4 correspond au statut 'Prospect' dans ArchiWeb.
     */
    const payload = {
      email: this.form.email,
      password: this.form.password,
      prenom: this.form.prenom,
      nom: this.form.nom,
      telephone: this.form.telephone,
      niveau_sportif: this.form.niveau_sportif,
      objectifs: this.form.objectifs,
      role_id: 4,
    };

    this.http.post<any>('/api/clients', payload).subscribe({
      next: () => {
        this.isSuccess = true;
        this.loading = false;

        setTimeout(() => {
          this.goLogin();
        }, 2000);
      },
      error: (e) => {
        console.error(e);
        this.error = e?.error?.message ?? "Erreur lors de l'inscription.";
        this.loading = false;
      },
    });
  }

  /**
   * Redirige l'utilisateur vers la page de connexion.
   */
  goLogin() {
    this.router.navigateByUrl('/login');
  }
}