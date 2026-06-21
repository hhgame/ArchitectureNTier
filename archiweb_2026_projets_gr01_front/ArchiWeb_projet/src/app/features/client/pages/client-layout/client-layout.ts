import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

/**
 * Composant de mise en page pour l'Espace Client (Layout).
 * * @description
 * Ce composant agit comme le squelette (Shell) de l'interface utilisateur pour tous les clients connectés.
 * Il fournit une structure commune incluant :
 * 1. **Navigation Latérale (Sidebar)** : Un menu dynamique basé sur une configuration d'objets.
 * 2. **Conteneur Dynamique** : Utilise `RouterModule` pour injecter les sous-pages (Dashboard, Profil, etc.).
 * 3. **Gestion de Session** : Fournit une méthode centralisée pour la déconnexion.
 * * ### Architecture :
 * Ce composant est un "Layout Component". Il est parent de toutes les routes définies dans 
 * les `children` du segment `/client` dans `app.routes.ts`.
 */
@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './client-layout.html',
  styleUrl: './client-layout.scss',
})
export class ClientLayoutComponent {
  /**
   * Configuration du menu de navigation.
   * Chaque élément définit un libellé, un chemin de redirection et un code d'icône.
   * @type {Array<{label: string, path: string, icon: string}>}
   */
  menu = [
    { label: 'Dashboard', path: '/client/dashboard', icon: 'PF' },
    { label: 'Mon profil', path: '/client/profil', icon: 'PR' },
    { label: 'Planning', path: '/client/planning', icon: 'PL' },
    { label: 'Programmes', path: '/client/entrainement', icon: 'TR' },
    { label: 'Boutique', path: '/client/boutique', icon: 'BT' },
    { label: 'Messagerie', path: '/client/messages', icon: 'MS' },
  ];

  constructor(private router: Router) {}

  /**
   * Procédure de déconnexion de l'utilisateur.
   * * @description
   * 1. Supprime les jetons d'authentification (`access_token` et `token`) du stockage local.
   * 2. Redirige l'utilisateur vers la page de `/login`.
   * Cette action invalide immédiatement l'accès aux routes protégées par le `authGuard`.
   */
  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}