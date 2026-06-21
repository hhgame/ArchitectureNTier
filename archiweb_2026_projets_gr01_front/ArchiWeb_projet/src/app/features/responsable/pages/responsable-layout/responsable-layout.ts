import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

/**
 * Composant de mise en page (Layout) exclusif aux Responsables de salle.
 * * @description
 * Ce composant structure l'interface utilisateur pour le rôle Responsable. 
 * Il agit comme un conteneur principal (Shell) qui définit :
 * - Le système de navigation supérieur ou latéral (Topbar/Sidebar) spécifique aux responsables.
 * - La zone d'affichage dynamique (`<router-outlet>`) pour les vues enfants (dashboard, effectifs, clients).
 * - La gestion de la session utilisateur (déconnexion).
 */
@Component({
  selector: 'app-responsable-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './responsable-layout.html',
  styleUrl: './responsable-layout.scss'
})
export class ResponsableLayout {

  /**
   * Constructeur du composant ResponsableLayout.
   * * @param {Router} router Service de routage Angular utilisé pour rediriger l'utilisateur vers la page de connexion.
   */
  constructor(
    private router: Router
  ) {}

  /**
   * Procède à la déconnexion sécurisée du responsable.
   * * @description
   * Après une confirmation utilisateur, cette méthode :
   * 1. Nettoie les données de session sensibles (Token JWT) du `localStorage`.
   * 2. Redirige l'utilisateur vers l'interface de connexion (`/login`).
   * @returns {void}
   */
  logout(): void {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
      // 1. Nettoyage du token de session
      localStorage.removeItem('token'); 
      
      // 2. Redirection vers la page de login
      this.router.navigate(['/login']);
    }
  }
}