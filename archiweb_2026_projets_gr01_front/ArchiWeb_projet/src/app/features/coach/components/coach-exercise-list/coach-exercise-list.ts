import { ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import { Auth } from '../../../../core/services/auth.service';
import { ContractBillingService } from '../../../../core/services/RequetesServices/contract-billing.service';
import { ExerciseService } from '../../../../core/services/RequetesServices/exercise.service';
import { ProgrammeService } from '../../../../core/services/RequetesServices/programme.service';

/**
 * Composant de gestion de la bibliothèque d'exercices et des programmes d'entraînement pour le Coach.
 * * @description
 * Ce composant permet aux coachs de :
 * 1. Gérer un catalogue d'exercices personnalisés (CRUD).
 * 2. Créer des programmes d'entraînement complexes en assemblant des exercices.
 * 3. Assigner des séries, répétitions et un ordre précis aux exercices au sein d'un programme.
 * 4. Suivre les ventes de programmes digitaux associés.
 */
@Component({
  selector: 'app-coach-exercise-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './coach-exercise-list.html',
  styleUrls: ['./coach-exercise-list.scss'],
})
export class CoachExerciseList implements OnInit {
  /** Liste immuable des catégories d'exercices disponibles */
  readonly categories = ['Cardio', 'Muscu', 'Stretching'];

  /** Section actuellement affichée dans l'interface */
  activeSection: 'exercises' | 'programmes' = 'exercises';

  /** Message d'erreur spécifique à la gestion des exercices */
  exerciseError = '';

  /** État de verrouillage pendant la sauvegarde d'un exercice */
  isSavingExercise = false;

  /** Identifiant du coach connecté extrait du profil */
  coachId: number | null = null;

  /** Liste des exercices appartenant au coach ou partagés */
  exercises: any[] = [];

  /** Liste des programmes créés par le coach */
  programmes: any[] = [];

  /** Liste des contrats pour le calcul des statistiques de vente */
  contracts: any[] = [];

  /** Modèle de données pour le formulaire d'exercice */
  exerciseForm = this.createExerciseForm();

  /** Modèle de données pour le formulaire de programme */
  programmeForm = this.createProgrammeForm();

  constructor(
    private authService: Auth,
    private exerciseService: ExerciseService,
    private programmeService: ProgrammeService,
    private contractBillingService: ContractBillingService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
  ) {}

  /**
   * Initialisation du composant.
   * Récupère le profil pour identifier le propriétaire des données et charge le catalogue.
   */
  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.coachId = profile.userId;
        this.loadData();
      },
    });
  }

  /**
   * Charge les exercices, programmes et contrats en parallèle.
   * Filtre les résultats pour ne montrer que les données appartenant au coach connecté.
   */
  loadData(): void {
    forkJoin({
      exercises: this.exerciseService.getExercises().pipe(catchError(() => of([]))),
      programmes: this.programmeService.getProgrammes().pipe(catchError(() => of([]))),
      contracts: this.contractBillingService.getContracts().pipe(catchError(() => of([]))),
    }).subscribe((data: any) => {
      this.exercises = (data.exercises || []).filter((exercise: any) => !exercise.coachOwnerId || exercise.coachOwnerId === this.coachId);
      this.programmes = (data.programmes || []).filter((programme: any) => !programme.coach_id || programme.coach_id === this.coachId);
      this.contracts = data.contracts || [];
      this.cdr.detectChanges();
    });
  }

  /**
   * Enregistre un nouvel exercice ou met à jour un exercice existant.
   * Valide la catégorie et l'URL du média avant l'envoi.
   */
  saveExercise(): void {
    if (this.isSavingExercise || !this.exerciseForm.nom?.trim() || !this.categories.includes(this.exerciseForm.categorie)) {
      return;
    }

    const payload = this.buildExercisePayload();
    const normalizedMediaUrl = payload.mediaUrl;
    
    if (this.exerciseForm.mediaUrl?.trim() && !normalizedMediaUrl) {
      this.exerciseError = 'Le lien media doit etre une URL valide.';
      this.flushView();
      return;
    }

    const request = this.exerciseForm.id
      ? this.exerciseService.updateExercise(this.exerciseForm.id, payload)
      : this.exerciseService.createExercise(payload);

    this.isSavingExercise = true;
    this.exerciseError = '';
    this.flushView();
    request.pipe(
      finalize(() => {
        this.ngZone.run(() => {
          this.isSavingExercise = false;
          this.flushView();
        });
      }),
    ).subscribe({
      next: (savedExercise) => {
        this.ngZone.run(() => {
          if (savedExercise?.id) {
            this.upsertExercise(savedExercise);
          } else {
            this.loadData();
          }

          this.exerciseForm = this.createExerciseForm();
          this.exerciseError = '';
          this.flushView();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.exerciseError = "Impossible d'enregistrer l'exercice.";
          this.flushView();
        });
      },
    });
  }

  /**
   * Prépare le formulaire pour l'édition d'un exercice.
   * @param exercise L'objet exercice à charger.
   */
  editExercise(exercise: any): void {
    this.exerciseForm = { ...exercise };
    this.exerciseError = '';
    this.cdr.detectChanges();
  }

  /**
   * Réinitialise le formulaire d'exercice et annule l'édition en cours.
   */
  cancelExerciseEdit(): void {
    this.exerciseForm = this.createExerciseForm();
    this.exerciseError = '';
    this.isSavingExercise = false;
    this.cdr.detectChanges();
  }

  /**
   * Supprime un exercice du catalogue après confirmation.
   * @param id Identifiant de l'exercice.
   */
  deleteExercise(id: number): void {
    this.exerciseService.deleteExercise(id).subscribe({
      next: () => this.loadData(),
      error: () => undefined,
    });
  }

  /**
   * Ajoute une nouvelle ligne d'exercice (série/reps) à la fin du programme en cours de création.
   */
  addExerciseLine(): void {
    this.programmeForm.exercices.push({ exercice_id: 0, ordre: this.programmeForm.exercices.length + 1, series: 3, reps: '10' });
    this.cdr.detectChanges();
  }

  /**
   * Retire une ligne d'exercice d'un programme et recalcule l'ordre des exercices restants.
   * @param index Position de l'exercice dans le tableau local.
   */
  removeExerciseLine(index: number): void {
    this.programmeForm.exercices.splice(index, 1);
    this.programmeForm.exercices.forEach((line: any, lineIndex: number) => {
      line.ordre = lineIndex + 1;
    });
    this.cdr.detectChanges();
  }

  /**
   * Enregistre le programme d'entraînement.
   * Concatène les notes de nutrition à la description et formate la liste des exercices.
   */
  saveProgramme(): void {
    const description = [this.programmeForm.description?.trim(), this.programmeForm.nutritionNotes?.trim() ? `Nutrition: ${this.programmeForm.nutritionNotes.trim()}` : '']
      .filter(Boolean)
      .join('\n\n');

    const payload = {
      titre: this.programmeForm.titre?.trim() || '',
      description,
      is_public: !!this.programmeForm.is_public,
      exercices: this.programmeForm.exercices.filter((line: any) => Number(line.exercice_id) > 0).map((line: any, index: number) => ({
        exercice_id: Number(line.exercice_id),
        ordre: index + 1,
        series: Number(line.series || 0),
        reps: line.reps || '',
      })),
    };

    const request = this.programmeForm.id
      ? this.programmeService.updateProgramme(this.programmeForm.id, payload)
      : this.programmeService.createProgramme(payload);

    request.subscribe({
      next: () => {
        this.programmeForm = this.createProgrammeForm();
        this.loadData();
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });
  }

  /**
   * Prépare le formulaire pour l'édition d'un programme existant.
   * Extrait les notes de nutrition de la description globale.
   * @param programme L'objet programme complet.
   */
  editProgramme(programme: any): void {
    this.programmeForm = {
      id: programme.id,
      titre: programme.titre,
      description: programme.description || '',
      is_public: !!programme.is_public,
      nutritionNotes: this.extractNutrition(programme.description || ''),
      exercices: (programme.programme_exercices || []).map((line: any, index: number) => ({
        exercice_id: line.exercice_id || line.exercice?.id || 0,
        ordre: index + 1,
        series: line.series || 3,
        reps: line.reps || '10',
      })),
    };
    if (!this.programmeForm.exercices.length) {
      this.addExerciseLine();
    }
    this.cdr.detectChanges();
  }

  /**
   * Supprime un programme d'entraînement.
   * @param id Identifiant du programme.
   */
  deleteProgramme(id: number): void {
    this.programmeService.deleteProgramme(id).subscribe({
      next: () => this.loadData(),
      error: () => undefined,
    });
  }

  /**
   * Change l'onglet actif entre la gestion des exercices et celle des programmes.
   */
  setSection(section: 'exercises' | 'programmes'): void {
    this.activeSection = section;
    this.cdr.detectChanges();
  }

  /**
   * Calcule le nombre de ventes pour un programme donné en parcourant les contrats de type digital.
   * @param programme Le programme à analyser.
   */
  getProgrammeSales(programme: any): number {
    return this.contracts.filter((contract) => contract.offer?.type_item === 'programme_digital' && contract.offer?.name?.includes(programme.titre)).length;
  }

  /**
   * Extrait le texte situé après le marqueur 'Nutrition:' dans la description.
   * @private
   */
  private extractNutrition(description: string): string {
    const marker = 'Nutrition:';
    return description.includes(marker) ? description.split(marker)[1].trim() : '';
  }

  /** Initialise un formulaire d'exercice vide. @private */
  private createExerciseForm(): any {
    return {
      nom: '',
      description: '',
      categorie: 'Muscu',
      mediaUrl: '',
    };
  }

  /**
   * Valide et normalise une URL de média.
   * @private
   */
  private normalizeMediaUrl(value: string): string | null {
    const trimmedValue = value?.trim();
    if (!trimmedValue) {
      return null;
    }

    try {
      return new URL(trimmedValue).toString();
    } catch {
      return null;
    }
  }

  /** Construit l'objet propre pour l'API d'exercices. @private */
  private buildExercisePayload(): any {
    return {
      nom: this.exerciseForm.nom?.trim() || '',
      description: this.exerciseForm.description?.trim() || '',
      categorie: this.exerciseForm.categorie || 'Muscu',
      mediaUrl: this.normalizeMediaUrl(this.exerciseForm.mediaUrl),
      coachOwnerId: this.coachId,
    };
  }

  /** Initialise un formulaire de programme vide avec une première ligne d'exercice. @private */
  private createProgrammeForm(): any {
    return {
      titre: '',
      description: '',
      nutritionNotes: '',
      is_public: false,
      exercices: [{ exercice_id: 0, ordre: 1, series: 3, reps: '10' }],
    };
  }

  /** Insertion d'un exercice. @private */
  private upsertExercise(exercise: any): void {
    const normalized = { ...exercise };
    const existingIndex = this.exercises.findIndex((entry) => entry.id === normalized.id);

    if (existingIndex >= 0) {
      this.exercises = this.exercises.map((entry) => (entry.id === normalized.id ? normalized : entry));
      return;
    }

    this.exercises = [normalized, ...this.exercises];
  }

  /** Mise-à-jour de la fenêtre. @private */
  private flushView(): void {
    this.cdr.detectChanges();
    setTimeout(() => this.cdr.detectChanges(), 0);
  }
}

