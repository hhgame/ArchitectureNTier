import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { Auth } from '../../../../core/services/auth.service';

/**
 * Composant de mise en page (Layout) pour l'espace Coach.
 * * @description
 * Ce composant sert de structure principale pour l'interface coach. Il gère :
 * 1. **La barre de navigation** et le menu latéral via le `router-outlet`.
 * 2. **L'affichage du profil** : Récupère le nom et génère les initiales du coach connecté.
 * 3. **La gestion de session** : Permet la déconnexion de l'utilisateur.
 */
@Component({
  selector: 'app-coach-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './coach-layout.html',
  styleUrls: ['./coach-layout.scss']
})
export class CoachLayout implements OnInit {
  /** Nom complet du coach affiché dans la barre latérale ou le header */
  nomComplet = '';
  
  /** Initiales extraites du prénom et du nom pour l'avatar par défaut */
  initiales = '';

  constructor(
    private authService: Auth,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  /**
   * Initialisation du composant.
   * * @description
   * 1. Récupère le profil simplifié de l'utilisateur via `authService`.
   * 2. Utilise l'ID obtenu pour récupérer les informations détaillées via `userService`.
   * 3. Formate le nom complet et génère les initiales.
   */
  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.userService.getUserById(profile.userId).subscribe({
          next: (user) => {
            this.nomComplet = `${user.prenom} ${user.nom}`;
            this.initiales = `${user.prenom?.[0] ?? 'C'}${user.nom?.[0] ?? 'O'}`.toUpperCase();
            this.cdr.detectChanges();
          },
          error: () => undefined,
        });
      },
      error: () => undefined,
    });
  }

  /**
   * Procédure de déconnexion.
   * * @description
   * Supprime le jeton d'authentification du stockage local et redirige vers la page de connexion.
   */
  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}