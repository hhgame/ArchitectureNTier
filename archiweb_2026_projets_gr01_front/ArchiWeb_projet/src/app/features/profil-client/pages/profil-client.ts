import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, of, switchMap, tap } from 'rxjs';

/**
 * Composant d'affichage du profil personnel du client.
 * * @description
 * Ce composant orchestre la récupération des données de l'utilisateur connecté en deux temps :
 * 1. Récupération des informations de session via le endpoint d'authentification.
 * 2. Récupération des détails métier du client via l'identifiant obtenu.
 * * Il gère également l'affichage des états de chargement, les erreurs de communication API
 * et expose des getters pour formater l'identité du client (initiales, nom complet).
 */
@Component({
  selector: 'app-profil-client',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './profil-client.html',
  styleUrl: './profil-client.scss',
})
export class ProfilClientComponent implements OnInit {
  /** * Objet contenant le profil client complet (données issues de /clients/:id).
   * Inclut les informations physiologiques, objectifs et données utilisateur liées.
   */
  me: any = null;

  /** * Résultat brut de l'appel à /auth/profile.
   * Contient généralement l'ID technique, l'email et le rôle de l'utilisateur.
   */
  authMe: any = null;

  /** Indicateur d'état de chargement asynchrone. */
  loading = true;

  /** Message d'erreur à afficher en cas d'échec de récupération des données. */
  error = '';

  /** Préfixe de l'URL de l'API. @private */
  private API = '/api';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  /**
   * Initialise le composant et lance la chaîne de récupération des données.
   * * @description
   * Le processus suit cette séquence :
   * - Vérification de la présence du token dans le localStorage.
   * - Appel HTTP vers `/auth/profile`.
   * - Utilisation de `switchMap` pour enchaîner sur l'appel `/clients/{userId}` une fois l'ID récupéré.
   * - Mise à jour des propriétés `authMe` et `me`.
   * - Gestion centralisée des erreurs et arrêt de l'état `loading`.
   */
  ngOnInit(): void {
    console.log('PROFIL INIT');
    this.loading = true;
    this.error = '';

    // 1) Vérifier token (optionnel si tu as déjà authGuard)
    const token = localStorage.getItem('access_token');
    if (!token) {
      this.error = 'Utilisateur non authentifié.';
      this.loading = false;
      return;
    }

    // 2) Appel /auth/profile (qui renvoie { userId, email, role })
    this.http.get(`${this.API}/auth/profile`).pipe(
      tap((data) => {
        console.log('ME DATA =', data);
        this.authMe = data;
      }),

      // 3) Enchaîner vers /clients/:id
      switchMap((data: any) => {
        const userId = Number(data?.userId ?? data?.user_id ?? data?.sub);
        if (!userId) {
          this.error = "Impossible de récupérer l'identifiant utilisateur.";
          return of(null);
        }
        return this.http.get(`${this.API}/clients/${userId}`);
      }),

      tap((client) => {
        console.log('CLIENT DATA =', client);
        this.me = client;
      }),

      catchError((err) => {
        console.error('HTTP ERROR =', err);
        this.error = 'Impossible de charger le profil.';
        return of(null);
      }),

      finalize(() => {
        // ✅ garanti exécuté (succès ou erreur)
        this.loading = false;

        // ✅ au cas où (si ton app est en mode “zoneless” / vite / etc.)
        this.cdr.detectChanges();
      })
    ).subscribe();
  }

  /**
   * Génère les initiales du client à partir de son prénom et de son nom.
   * * @returns {string} Les initiales en majuscules (ex: "JD") ou "CL" par défaut.
   */
  get initials(): string {
    const prenom = this.me?.user?.prenom ?? '';
    const nom = this.me?.user?.nom ?? '';
    const ini = ((prenom[0] ?? '') + (nom[0] ?? '')).toUpperCase();
    return ini || 'CL';
  }

  /**
   * Formate le nom complet du client.
   * * @returns {string} Le format "Prénom Nom" ou "Utilisateur" par défaut.
   */
  get fullName(): string {
    const prenom = this.me?.user?.prenom ?? '';
    const nom = this.me?.user?.nom ?? '';
    return `${prenom} ${nom}`.trim() || 'Utilisateur';
  }
}