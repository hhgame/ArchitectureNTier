import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExerciseService } from '../../../../core/services/RequetesServices/exercise.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';

/**
 * Composant de gestion de la Bibliothèque d'Exercices.
 * * @description
 * Permet au Coach ou à l'Administrateur de :
 * - Lister l'ensemble des exercices disponibles dans la base de données.
 * - Créer de nouveaux exercices avec un lien vidéo démonstratif (CRUD).
 * - Modifier ou supprimer un exercice existant.
 * - Assigner un exercice à un coach spécifique (coachOwnerId).
 */
@Component({
  selector: 'app-admin-exercise-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-exercise-list.html',
  styleUrl: './admin-exercise-list.scss'
})
export class AdminExerciseList implements OnInit {
  
  /** * Liste brute et complète de tous les exercices récupérés depuis l'API.
   * @type {any[]} 
   */
  exercises: any[] = [];

  /** * Liste des exercices filtrée par la barre de recherche (affichée dans le tableau).
   * @type {any[]} 
   */
  filteredExercises: any[] = [];

  /** * Liste des utilisateurs ayant le rôle Coach ou Admin, utilisée pour le menu déroulant d'attribution (`coachOwnerId`).
   * @type {any[]} 
   */
  coaches: any[] = [];

  /** * Indicateur de chargement global pour afficher un spinner pendant les requêtes API.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle la visibilité de la modale de création et d'édition d'un exercice.
   * @type {boolean} 
   */
  isModalOpen: boolean = false;

  /** * Contrôle la visibilité de la modale affichant les détails complets d'un exercice.
   * @type {boolean} 
   */
  isDetailModalOpen: boolean = false;

  /** * Terme de recherche saisi par l'utilisateur pour filtrer la liste des exercices.
   * @type {string} 
   */
  searchTerm: string = '';

  /** * Modèle de données stockant les informations de l'exercice actuellement en cours de création ou d'édition.
   * @type {any} 
   */
  currentExercise: any = {};

  /** * Contient les données détaillées de l'exercice sélectionné pour l'affichage dans la modale de détails.
   * @type {any | null} 
   */
  selectedExercise: any = null;

  /**
   * Constructeur du composant AdminExerciseList.
   * * @param {ExerciseService} exerciseService Service gérant les appels API liés aux exercices.
   * @param {UserService} userService Service gérant les appels API liés aux utilisateurs (pour récupérer les coachs).
   * @param {ChangeDetectorRef} cdr Service Angular permettant de forcer la détection des changements de la vue.
   */
  constructor(
    private exerciseService: ExerciseService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Déclenche le chargement global des exercices et des coachs.
   */
  ngOnInit(): void {
    this.loadAllData();
  }

  /**
   * Charge la liste des exercices et la liste des coachs depuis le backend.
   * Applique également un décodage UTF-8 sur les champs textuels des exercices pour corriger d'éventuels problèmes d'encodage.
   */
  loadAllData(): void {
    this.loading = true;

    // 1. Charger les exercices
    this.exerciseService.getExercises().subscribe({
      next: (data) => {
        this.exercises = data.map(ex => ({
          ...ex,
          nom: this.decodeUtf8(ex.nom),
          description: this.decodeUtf8(ex.description),
          categorie: this.decodeUtf8(ex.categorie)
        }));
        this.filteredExercises = [...this.exercises];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });

    // 2. Charger les coachs pour le champ coachOwnerId
    this.userService.getAllUsers().subscribe(users => {
      // Filtrer pour ne garder que les admins (1) et coachs (2)
      this.coaches = users.filter(u => u.role_id === 1 || u.role_id === 2).map(c => ({
        id: c.id,
        fullName: `${this.decodeUtf8(c.prenom)} ${this.decodeUtf8(c.nom)}`
      }));
    });
  }

  /**
   * Filtre dynamiquement la liste des exercices affichés en fonction du texte saisi
   * dans la barre de recherche (recherche insensible à la casse sur le nom et la catégorie).
   */
  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredExercises = this.exercises.filter(ex => 
      ex.nom?.toLowerCase().includes(term) || 
      ex.categorie?.toLowerCase().includes(term)
    );
  }

  /**
   * Ouvre la modale pour créer un nouvel exercice ou éditer un exercice existant.
   * * @param {any} [exercise] (Optionnel) Les données de l'exercice à modifier. Si non fourni, le formulaire est initialisé à vide pour une création.
   */
  openModal(exercise?: any): void {
    if (exercise) {
      // Mode Édition
      this.currentExercise = { ...exercise };
    } else {
      // Mode Création par défaut
      this.currentExercise = {
        nom: '',
        description: '',
        categorie: 'Muscu',
        mediaUrl: '',
        coachOwnerId: null
      };
    }
    this.isModalOpen = true;
  }

  /**
   * Enregistre l'exercice en base de données.
   * Gère intelligemment la création (POST) s'il n'y a pas d'ID, ou la mise à jour (PATCH) si un ID existe.
   * Effectue un typage strict (Number) sur l'ID du coach pour respecter le DTO NestJS.
   */
  saveExercise(): void {
    if (!this.currentExercise.nom || !this.currentExercise.categorie || !this.currentExercise.coachOwnerId) {
      alert("Veuillez remplir les champs obligatoires (Nom, Catégorie, Coach).");
      return;
    }

    // Typage strict pour éviter les erreurs NestJS "doit être un nombre entier"
    const payload = {
      nom: this.currentExercise.nom,
      description: this.currentExercise.description,
      categorie: this.currentExercise.categorie,
      mediaUrl: this.currentExercise.mediaUrl || null,
      coachOwnerId: Number(this.currentExercise.coachOwnerId)
    };

    const request = this.currentExercise.id 
      ? this.exerciseService.updateExercise(this.currentExercise.id, payload) // PATCH
      : this.exerciseService.createExercise(payload); // POST

    request.subscribe({
      next: () => {
        alert(`Exercice ${this.currentExercise.id ? 'modifié' : 'créé'} avec succès !`);
        this.isModalOpen = false;
        this.loadAllData();
      },
      error: (err) => alert("Erreur : " + (err.error?.message || "Action impossible"))
    });
  }

  /**
   * Supprime définitivement un exercice du catalogue après confirmation de l'utilisateur.
   * Stoppe la propagation du clic pour éviter d'ouvrir accidentellement la modale de détails.
   * * @param {Event} event L'événement JavaScript de clic.
   * @param {number} id L'identifiant unique de l'exercice à supprimer.
   */
  deleteExercise(event: Event, id: number): void {
    event.stopPropagation();
    if (confirm("Supprimer cet exercice définitivement du catalogue ?")) {
      this.exerciseService.deleteExercise(id).subscribe({
        next: () => {
          alert("Exercice supprimé.");
          this.loadAllData();
        },
        error: (err) => alert("Erreur lors de la suppression.")
      });
    }
  }

  /**
   * Ouvre la modale de visualisation affichant les détails complets d'un exercice spécifique.
   * * @param {any} exercise L'objet contenant les données de l'exercice à consulter.
   */
  openDetails(exercise: any): void {
    this.selectedExercise = exercise;
    this.isDetailModalOpen = true;
    this.cdr.detectChanges();
  }

  /**
   * Ouvre l'URL du média (vidéo/image) associé à l'exercice dans un nouvel onglet du navigateur.
   * * @param {Event} event L'événement JavaScript de clic.
   * @param {string} url L'URL complète du média à ouvrir.
   */
  openMedia(event: Event, url: string): void {
    event.stopPropagation();
    if (url) window.open(url, '_blank');
  }

  /**
   * Utilitaire privé pour décoder les chaînes de caractères UTF-8 mal formatées
   * en provenance de la base de données.
   * * @private
   * @param {string | undefined} str La chaîne de caractères à décoder.
   * @returns {string} La chaîne décodée correctement, ou la chaîne originale en cas d'erreur.
   */
  private decodeUtf8(str: string | undefined): string {
    if (!str) return '';
    try { 
      return decodeURIComponent(escape(str)); 
    } catch { 
      return str; 
    }
  }
}