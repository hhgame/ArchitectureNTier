import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProgrammeService } from '../../../../core/services/RequetesServices/programme.service';
import { ExerciseService } from '../../../../core/services/RequetesServices/exercise.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant Master Admin pour la gestion des programmes sportifs.
 * * @description
 * Fournit une interface avancée avec une architecture en "Builder" permettant 
 * de composer dynamiquement des programmes d'entraînement à partir de la bibliothèque d'exercices.
 * Gère la création, la modification (avec récupération de la composition), et la suppression des programmes.
 */
@Component({
  selector: 'app-admin-programme-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './admin-programme-list.html',
  styleUrl: './admin-programme-list.scss'
})
export class AdminProgrammeList implements OnInit {
  
  /** * Liste complète des programmes récupérés depuis l'API.
   * @type {any[]} 
   */
  programmes: any[] = [];

  /** * Liste des programmes filtrée par la barre de recherche (affichée dans le tableau).
   * @type {any[]} 
   */
  filteredProgrammes: any[] = [];

  /** * Liste complète de tous les exercices disponibles dans la base de données, 
   * utilisée pour alimenter les menus déroulants du "Builder".
   * @type {any[]} 
   */
  allExercises: any[] = []; 
  
  /** * Indicateur d'état de chargement global de la page.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle la visibilité de la modale du Builder de programme.
   * @type {boolean} 
   */
  isModalOpen: boolean = false;

  /** * Terme de recherche saisi par l'utilisateur pour filtrer les programmes.
   * @type {string} 
   */
  searchTerm: string = '';

  /** * Modèle de données stockant le programme en cours d'édition ou de création.
   * Aligné strictement sur le DTO attendu par le backend (titre, description, is_public, exercices).
   * @type {any} 
   */
  currentProgramme: any = {
    titre: '',
    description: '',
    is_public: false,
    exercices: [] 
  };

  /** * Identifiant du programme en cours d'édition. Vaut `null` si on est en mode création.
   * @type {number | null} 
   */
  editingId: number | null = null;

  /**
   * Constructeur du composant AdminProgrammeList.
   * * @param {ProgrammeService} programmeService Service gérant les appels API liés aux programmes.
   * @param {ExerciseService} exerciseService Service gérant les appels API liés aux exercices.
   * @param {ChangeDetectorRef} cdr Service Angular pour forcer la détection des changements de la vue.
   */
  constructor(
    private programmeService: ProgrammeService,
    private exerciseService: ExerciseService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Déclenche le chargement de toutes les données nécessaires (programmes et bibliothèque d'exercices).
   */
  ngOnInit(): void {
    this.loadAllData();
  }

  /**
   * Charge la liste complète des programmes et la bibliothèque globale d'exercices depuis le backend.
   * Met fin à l'état de chargement une fois les programmes reçus.
   * @returns {void}
   */
  loadAllData(): void {
    this.loading = true;
    this.programmeService.getProgrammes().subscribe({
      next: (data) => {
        this.programmes = data;
        this.filteredProgrammes = [...this.programmes];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });

    this.exerciseService.getExercises().subscribe(exos => {
      this.allExercises = exos;
    });
  }

  /**
   * Ajoute une nouvelle ligne vide (un exercice) dans l'interface du "Builder" de programme.
   * Initialise les valeurs par défaut (3 séries, 12 répétitions, et auto-incrémente l'ordre).
   * @returns {void}
   */
  addExerciseToDraft(): void {
    this.currentProgramme.exercices.push({
      exercice_id: null,
      series: 3,
      reps: '12',
      ordre: this.currentProgramme.exercices.length + 1
    });
  }

  /**
   * Retire une ligne spécifique d'exercice depuis l'interface du "Builder".
   * * @param {number} index L'index du tableau correspondant à la ligne à supprimer.
   * @returns {void}
   */
  removeExerciseFromDraft(index: number): void {
    this.currentProgramme.exercices.splice(index, 1);
  }

  /**
   * Ouvre la modale du Builder pour créer un nouveau programme ou en modifier un existant.
   * Si un programme est fourni, pré-remplit le formulaire et mappe les exercices liés 
   * (`programme_exercices`) pour les afficher dans le Builder.
   * * @param {any} [prog] (Optionnel) Les données du programme à modifier. Si non fourni, ouvre un formulaire vierge.
   * @returns {void}
   */
  openModal(prog?: any): void {
    if (prog) {
      this.editingId = prog.id;
      this.currentProgramme = {
        titre: prog.titre,
        description: prog.description,
        is_public: prog.is_public,
        exercices: prog.programme_exercices?.map((pe: any) => ({
          exercice_id: pe.exercice_id,
          series: pe.series,
          reps: pe.reps,
          ordre: pe.ordre
        })) || []
      };
    } else {
      this.editingId = null;
      this.currentProgramme = { titre: '', description: '', is_public: false, exercices: [] };
      this.addExerciseToDraft(); // Ajoute une première ligne vide par défaut
    }
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  /**
   * Sauvegarde le programme construit via l'API.
   * Nettoie et type strictement le payload (filtre les lignes vides, convertit les types en Number/String/Boolean) 
   * pour éviter les rejets (erreurs 400) par le validateur du backend NestJS.
   * @returns {void}
   */
  saveProgramme(): void {
    if (!this.currentProgramme.titre) {
      alert("Le titre est obligatoire.");
      return;
    }

    const payload = {
      titre: this.currentProgramme.titre,
      description: this.currentProgramme.description || '',
      is_public: !!this.currentProgramme.is_public,
      // Nettoyage et typage strict des exercices du builder
      exercices: this.currentProgramme.exercices
        .filter((e: any) => e.exercice_id)
        .map((e: any) => ({
          exercice_id: Number(e.exercice_id),
          ordre: Number(e.ordre),
          series: Number(e.series),
          reps: String(e.reps)
        }))
    };

    const request = this.editingId 
      ? this.programmeService.updateProgramme(this.editingId, payload)
      : this.programmeService.createProgramme(payload);

    request.subscribe({
      next: () => {
        this.isModalOpen = false;
        this.loadAllData();
      },
      error: (err) => alert("Erreur serveur : " + (err.error?.message || "Vérifiez vos champs"))
    });
  }

  /**
   * Filtre la liste des programmes affichés dans le tableau en fonction du texte saisi 
   * dans la barre de recherche (recherche sur le titre).
   * @returns {void}
   */
  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredProgrammes = this.programmes.filter(p => p.titre?.toLowerCase().includes(term));
  }

  /**
   * Tente de supprimer définitivement un programme de la base de données.
   * Stoppe la propagation du clic pour éviter d'ouvrir la modale d'édition.
   * Gère intelligemment les erreurs 500 si la base de données bloque la suppression 
   * (ex: programme utilisé par des clients).
   * * @param {Event} event L'événement JavaScript natif de clic.
   * @param {number} id L'identifiant technique du programme à supprimer.
   * @returns {void}
   */
  deleteProgramme(event: Event, id: number): void {
    event.stopPropagation();
    if (confirm("Supprimer définitivement ce programme ? (Cette action effacera aussi sa composition)")) {
      
      this.programmeService.deleteProgramme(id).subscribe({
        next: () => {
          alert("Programme supprimé avec succès !");
          this.loadAllData();
        },
        error: (err) => {
          console.error("Erreur de suppression :", err);
          // On affiche une erreur compréhensible à l'utilisateur
          if (err.status === 500) {
            alert("Erreur 500 : Le serveur a refusé la suppression. Le programme est probablement lié à d'autres données.");
          } else {
            alert("Erreur : " + (err.error?.message || "Impossible de supprimer le programme."));
          }
        }
      });
      
    }
  }
}