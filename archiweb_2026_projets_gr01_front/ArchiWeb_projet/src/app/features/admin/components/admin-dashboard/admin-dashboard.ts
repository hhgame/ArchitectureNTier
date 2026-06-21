import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { of, forkJoin } from 'rxjs';

// Import de tes vrais services métier
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { ProgrammeService } from '../../../../core/services/RequetesServices/programme.service';
import { ExerciseService } from '../../../../core/services/RequetesServices/exercise.service';

/**
 * Tableau de bord (Dashboard) pour le Master Admin.
 * * @description 
 * Ce composant sert de point d'entrée pour l'administrateur système.
 * Il affiche l'état de santé du serveur API en temps réel (ping/latence) 
 * et consolide les métriques clés de l'application (nombre d'utilisateurs, coachs, programmes) 
 * en interrogeant la base de données en parallèle.
 */
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss'
})
export class AdminDashboard implements OnInit {
  
  /** * État actuel de la connexion avec le serveur backend (NestJS).
   * @type {'checking' | 'online' | 'offline'} 
   */
  apiStatus: 'checking' | 'online' | 'offline' = 'checking';

  /** * Latence calculée en millisecondes pour joindre l'API.
   * @type {number} 
   */
  pingMs: number = 0;

  /** * Objet consolidant les statistiques réelles extraites de la base de données.
   * @type {{ totalUsers: number, coaches: number, clients: number, programmes: number, exercices: number }} 
   */
  stats = {
    totalUsers: 0,
    coaches: 0,
    clients: 0,
    programmes: 0,
    exercices: 0
  };

  /** * Indicateur de chargement pendant la récupération asynchrone des statistiques métier.
   * @type {boolean} 
   */
  loadingStats: boolean = true;

  /**
   * Constructeur du composant AdminDashboard.
   * * @param {HttpClient} http Client HTTP natif d'Angular pour ping l'API brute.
   * @param {UserService} userService Service pour récupérer les données des utilisateurs et leurs rôles.
   * @param {ProgrammeService} programmeService Service pour récupérer les statistiques des programmes.
   * @param {ExerciseService} exerciseService Service pour récupérer les statistiques des exercices.
   * @param {ChangeDetectorRef} cdr Service pour forcer la détection des changements d'Angular.
   */
  constructor(
    private http: HttpClient,
    private userService: UserService,
    private programmeService: ProgrammeService,
    private exerciseService: ExerciseService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Lance le test de santé de l'API et la collecte des statistiques métier.
   */
  ngOnInit(): void {
    this.checkApiHealth();
    this.loadRealBusinessData();
  }

  /**
   * Vérifie si le serveur NestJS est joignable et mesure le temps de réponse (latence).
   * * @description
   * Envoie une requête GET sur la route racine `/api`.
   * Met à jour `apiStatus` à 'online' si succès, ou 'offline' si échec.
   * Intercepte l'erreur avec `catchError` pour éviter que l'application ne plante si l'API est tombée.
   */
  checkApiHealth(): void {
    const startTime = Date.now();
    // On appelle GET /api (qui renvoie juste un texte type "Hello World" ou 200 OK)
    this.http.get('/api', { responseType: 'text' }).pipe(
      map(() => {
        this.pingMs = Date.now() - startTime;
        this.apiStatus = 'online';
      }),
      catchError(() => {
        this.apiStatus = 'offline';
        return of(null); // On attrape l'erreur de manière silencieuse pour le front
      })
    ).subscribe(() => this.cdr.detectChanges());
  }

  /**
   * Récupère les données réelles de la base de données en parallèle via `forkJoin`.
   * * @description
   * Exécute 3 requêtes HTTP simultanément (Utilisateurs, Programmes, Exercices).
   * Parse ensuite les résultats pour alimenter l'objet `stats`.
   * Gère les erreurs par requête avec `catchError(() => of([]))` pour garantir que 
   * si une table échoue, les autres statistiques s'affichent quand même.
   */
  loadRealBusinessData(): void {
    // forkJoin permet de lancer les 3 requêtes en même temps et d'attendre qu'elles finissent
    forkJoin({
      users: this.userService.getAllUsers().pipe(catchError(() => of([]))),
      programmes: this.programmeService.getProgrammes().pipe(catchError(() => of([]))),
      exercises: this.exerciseService.getExercises().pipe(catchError(() => of([])))
    }).subscribe((data: any) => {
      
      const usersList = data.users || [];
      this.stats.totalUsers = usersList.length;
      
      // Extraction et comptage par rôles (Basé sur le dictionnaire SQL : 2 = Coach, 3 = Client)
      this.stats.coaches = usersList.filter((u: any) => u.role_id === 2).length;
      this.stats.clients = usersList.filter((u: any) => u.role_id === 3).length;
      
      this.stats.programmes = (data.programmes || []).length;
      this.stats.exercices = (data.exercises || []).length;

      this.loadingStats = false;
      this.cdr.detectChanges();
    });
  }
}