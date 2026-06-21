import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { TrackingStatsService } from '../../../../core/services/RequetesServices/tracking-stats.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant du tableau de bord décisionnel (Dashboard) pour le Responsable de salle.
 * * @description
 * Ce composant implémente une stratégie de **"Pré-chargement en cache"** (Prefetching & Caching).
 * Au démarrage, il récupère l'intégralité des coachs puis exécute simultanément les requêtes
 * de statistiques pour chaque coach via un `forkJoin`. 
 * * Les bénéfices de cette architecture sont :
 * 1. Une navigation instantanée entre les coachs sans nouvel appel réseau.
 * 2. La suppression totale des "Race Conditions".
 * 3. Une expérience utilisateur fluide grâce à des transitions esthétiques contrôlées.
 */
@Component({
  selector: 'app-responsable-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './responsable-dashboard.html',
  styleUrl: './responsable-dashboard.scss'
})
export class ResponsableDashboard implements OnInit {
  
  /** * Liste complète de tous les coachs récupérés depuis l'API.
   * @type {any[]} 
   */
  coaches: any[] = [];

  /** * Identifiant (ID) du coach actuellement sélectionné et affiché à l'écran.
   * @type {number | null} 
   */
  selectedCoachId: number | null = null;

  /** * Chaîne de caractères utilisée pour filtrer la liste des coachs dans le tableau de l'effectif.
   * @type {string} 
   */
  searchQuery: string = '';

  /** * Dictionnaire (clé/valeur) stockant les statistiques pré-chargées.
   * La clé correspond à l'ID du coach, la valeur contient ses indicateurs clés (KPI).
   * @type {{ [coachId: number]: any }} 
   */
  statsCache: { [coachId: number]: any } = {};

  /** * Indicateur d'état pour le chargement massif initial des données.
   * @type {boolean} 
   */
  isGlobalLoading: boolean = true; 

  /** * Indicateur d'état pour l'animation de transition lors du changement de coach.
   * @type {boolean} 
   */
  isSwitching: boolean = false; 

  /** * Objet de données statistiques actuellement lié aux cartes KPI de la vue HTML.
   * @type {{ total_turnover: number, active_clients: number, occupancy_rate: number, total_sessions: number }} 
   */
  stats = {
    total_turnover: 0,
    active_clients: 0,
    occupancy_rate: 0,
    total_sessions: 0
  };

  /**
   * Getter dynamique filtrant la liste des coachs du tableau inférieur.
   * @returns {any[]} La liste des coachs filtrée selon le nom, le prénom ou l'email.
   */
  get filteredCoaches(): any[] {
    if (!this.searchQuery) return this.coaches;
    const term = this.searchQuery.toLowerCase().trim();
    return this.coaches.filter(c => 
      (c.prenom && c.prenom.toLowerCase().includes(term)) ||
      (c.nom && c.nom.toLowerCase().includes(term)) ||
      (c.email && c.email.toLowerCase().includes(term))
    );
  }

  /**
   * Constructeur du composant ResponsableDashboard.
   * * @param {UserService} userService Service pour la gestion des utilisateurs.
   * @param {TrackingStatsService} statsService Service pour la récupération des indicateurs de performance.
   * @param {ChangeDetectorRef} cdr Service pour forcer la mise à jour de la vue Angular.
   * @param {NgZone} zone Service pour garantir l'exécution des mises à jour d'état dans la zone Angular.
   */
  constructor(
    private userService: UserService,
    private statsService: TrackingStatsService,
    private cdr: ChangeDetectorRef,
    private zone: NgZone 
  ) {}

  /**
   * Initialisation du composant : déclenchement du chargement global.
   */
  ngOnInit(): void {
    this.loadAllData();
  }

  /**
   * Fonction principale de "Prefetching" (Pré-chargement).
   * * @description
   * Exécute les étapes suivantes :
   * 1. Récupère tous les utilisateurs filtrés par le rôle "Coach" (role_id === 2).
   * 2. Crée dynamiquement une file d'attente de requêtes HTTP pour chaque coach.
   * 3. Utilise `forkJoin` pour traiter ces requêtes en parallèle.
   * 4. Stocke les résultats formatés dans `statsCache` pour une consultation ultérieure hors-ligne.
   * @returns {void}
   */
  loadAllData(): void {
    this.isGlobalLoading = true;

    this.userService.getAllUsers().subscribe({
      next: (users) => {
        const loadedCoaches = users
          .filter(u => u.role_id === 2)
          .sort((a, b) => (a.nom || '').localeCompare(b.nom || ''));

        if (loadedCoaches.length === 0) {
          this.zone.run(() => {
            this.coaches = [];
            this.isGlobalLoading = false;
            this.cdr.detectChanges();
          });
          return;
        }

        // Préparation de la file de requêtes statistiques
        const statsRequests = loadedCoaches.map(coach => 
          this.statsService.getStatsForSpecificCoach(coach.id).pipe(
            catchError(() => of({ total_turnover: 0, active_clients: 0, occupancy_rate: 0, total_sessions: 0 })),
            map(data => ({ coachId: coach.id, data }))
          )
        );

        // Exécution parallèle massive
        forkJoin(statsRequests).subscribe(results => {
          this.zone.run(() => {
            results.forEach(res => {
              this.statsCache[res.coachId] = {
                total_turnover: Number(res.data.total_turnover) || 0,
                active_clients: Number(res.data.active_clients) || 0,
                occupancy_rate: Number(res.data.occupancy_rate) || 0,
                total_sessions: Number(res.data.total_sessions) || 0
              };
            });

            // Mise à jour atomique de l'état
            this.coaches = loadedCoaches; 
            this.selectedCoachId = this.coaches[0].id;
            this.displayStatsFromCache();
            
            this.isGlobalLoading = false;
            this.cdr.detectChanges();
          });
        });
      },
      error: (err) => {
        console.error("Erreur critique lors du chargement des coachs", err);
        this.zone.run(() => {
          this.isGlobalLoading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  /**
   * Lit et injecte les données du cache local dans l'objet `stats` lié à la vue.
   * Ne génère aucun appel réseau.
   * @private
   */
  displayStatsFromCache(): void {
    if (this.selectedCoachId && this.statsCache[this.selectedCoachId]) {
      this.stats = { ...this.statsCache[this.selectedCoachId] };
    }
  }

  /**
   * Gère la transition esthétique lors du changement de données.
   * Simule un court délai de traitement (400ms) pour une meilleure perception utilisateur (UX).
   */
  triggerRefresh(): void {
    this.isSwitching = true;
    
    // Remise à zéro visuelle pour l'effet de transition
    this.stats = { total_turnover: 0, active_clients: 0, occupancy_rate: 0, total_sessions: 0 };
    
    setTimeout(() => {
      this.zone.run(() => {
        this.displayStatsFromCache();
        this.isSwitching = false;
        this.cdr.detectChanges();
      });
    }, 400);
  }

  /**
   * Gère le changement de sélection de coach via le menu déroulant.
   * * @param {any} newCoachId Identifiant du nouveau coach sélectionné.
   */
  onCoachSelection(newCoachId: any): void {
    this.selectedCoachId = Number(newCoachId);
    this.triggerRefresh();
  }

  /**
   * Sélectionne un coach directement depuis le tableau de l'effectif.
   * Met à jour le dashboard et remonte la page fluidement vers les indicateurs.
   * * @param {any} coachId Identifiant du coach choisi dans le tableau.
   */
  selectCoachFromTable(coachId: any): void {
    this.selectedCoachId = Number(coachId);
    this.triggerRefresh();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}