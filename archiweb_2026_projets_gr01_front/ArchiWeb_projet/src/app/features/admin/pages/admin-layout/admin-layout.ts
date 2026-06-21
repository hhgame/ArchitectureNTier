import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

/**
 * Composant de mise en page (Layout) exclusif à l'espace Administration.
 * * @description
 * Ce composant structure l'interface utilisateur globale pour les administrateurs.
 * **Rôle principal** :
 * - Fournir un menu de navigation latéral fixe (Sidebar) avec tous les liens d'administration.
 * - Encapsuler le `<router-outlet>` où les sous-composants (dashboard, utilisateurs, etc.) s'affichent dynamiquement.
 * - Gérer les actions transversales comme la déconnexion sécurisée.
 */
@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss'
})
export class AdminLayout {
  
  /**
   * Constructeur du composant AdminLayout.
   * * @param {Router} router Service de routage Angular utilisé pour rediriger l'utilisateur après déconnexion.
   */
  constructor(private router: Router) {}

  /**
   * Déconnecte l'administrateur de l'application.
   * * @description
   * - Supprime le token d'authentification JWT stocké dans le `localStorage`.
   * - Redirige instantanément l'utilisateur vers la page de connexion publique (`/login`).
   * @returns {void}
   */
  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}