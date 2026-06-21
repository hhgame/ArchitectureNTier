import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SalleService } from '../../../core/services/RequetesServices/salle.service';
import { UserService } from '../../../core/services/RequetesServices/user.service';
import { SafeCharsPipe } from '../../../core/pipe/safe-chars.pipe';

/**
 * Composant de gestion du parc immobilier (Salles) et du staffing (Coachs).
 * * @description
 * Ce composant offre une double interface :
 * 1. **Mode Master Admin** : Gestion complète des structures et assignation des Responsables de salle.
 * 2. **Mode Responsable** : Gestion simplifiée des informations de sa propre salle et pilotage de son équipe de coachs.
 * * Il intègre une logique complexe d'affiliation (ManyToMany) entre les salles et les coachs.
 */
@Component({
  selector: 'app-admin-salle-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './admin-responsable-salle-list.html',
  styleUrl: './admin-responsable-salle-list.scss'
})
export class AdminResponsableSalleList implements OnInit {
  
  /** * Liste de toutes les salles (ou de la salle gérée) récupérée depuis le serveur.
   * @type {any[]} 
   */
  salles: any[] = [];

  /** * Liste des utilisateurs ayant le rôle 'Responsable' (role_id === 5), utile pour l'attribution des salles.
   * @type {any[]} 
   */
  responsables: any[] = [];

  /** * Liste complète de tous les coachs enregistrés dans le système.
   * @type {any[]} 
   */
  allCoaches: any[] = []; 
  
  /** * Indicateur d'état de chargement global pour l'interface.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle la visibilité de la modale de création/édition d'une salle.
   * @type {boolean} 
   */
  isModalOpen: boolean = false;

  /** * Contrôle la visibilité de la modale de gestion du staff (Affiliation des coachs).
   * @type {boolean} 
   */
  isStaffModalOpen: boolean = false;

  /** * Flag indiquant si l'utilisateur connecté possède les droits 'Master Admin'.
   * @type {boolean} 
   */
  isAdmin: boolean = false;

  /** * Identifiant technique de l'utilisateur connecté, extrait du token JWT.
   * @type {number | null} 
   */
  currentUserId: number | null = null;
  
  /** * Modèle de données pour la création ou la modification d'une structure salle.
   * @type {any} 
   */
  newSalle: any = { nom: '', adresse: '', ville: '', code_postal: '', responsable_id: null };

  /** * Identifiant de la salle en cours d'édition. Vaut `null` en mode création.
   * @type {number | null} 
   */
  editingSalleId: number | null = null;

  /** * Référence vers la salle actuellement sélectionnée pour la gestion du staff.
   * @type {any | null} 
   */
  selectedSalle: any = null;

  /** * Liste des coachs actuellement rattachés à la salle sélectionnée.
   * @type {any[]} 
   */
  currentStaff: any[] = [];

  /** * Liste des coachs disponibles dans le système mais non encore affectés à la salle sélectionnée.
   * @type {any[]} 
   */
  availableCoaches: any[] = [];

  /**
   * Constructeur du composant AdminResponsableSalleList.
   * * @param {SalleService} salleService Service pour la gestion CRUD et l'affiliation des salles.
   * @param {UserService} userService Service pour la récupération des profils utilisateurs et rôles.
   * @param {ChangeDetectorRef} cdr Service pour forcer la détection des changements (gestion des modales et listes filtrées).
   */
  constructor(
    private salleService: SalleService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Initialisation : identification des droits de l'utilisateur et chargement des données.
   */
  ngOnInit(): void {
    this.checkUserRole();
    this.loadData();
  }

  /**
   * Extrait le rôle (role_id) et l'ID utilisateur à partir du token JWT stocké en local.
   * @private
   */
  private checkUserRole(): void {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.isAdmin = payload.role_id === 1;
        this.currentUserId = payload.sub || payload.userId; 
      } catch (e) {
        console.error("Erreur de décodage du token", e);
      }
    }
  }

  /**
   * Charge les salles, les coachs et (optionnellement) les responsables depuis le backend.
   * Si une salle est déjà sélectionnée dans la modale staff, elle est rafraîchie automatiquement.
   * @returns {void}
   */
  loadData(): void {
    this.loading = true;
    this.salleService.getSalles().subscribe({
      next: (data) => {
        this.salles = data;
        this.loading = false;
        if (this.selectedSalle) {
          this.selectedSalle = this.salles.find(s => s.id === this.selectedSalle.id);
          this.refreshStaffLists();
        }
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });

    this.userService.getAllUsers().subscribe(users => {
      this.allCoaches = users.filter(u => u.role_id === 2);
      if (this.isAdmin) {
        this.responsables = users.filter(u => u.role_id === 5);
      }
    });
  }

  /**
   * Prépare et ouvre la modale d'édition pour une salle existante.
   * @param {any} salle L'objet salle à modifier.
   */
  openEditModal(salle: any): void {
    this.editingSalleId = salle.id;
    this.newSalle = { ...salle }; 
    this.isModalOpen = true;
  }

  /**
   * Prépare et ouvre la modale de création pour une nouvelle structure.
   * Pré-affecte automatiquement le responsable s'il n'est pas Admin.
   */
  openCreateModal(): void {
    this.editingSalleId = null;
    this.newSalle = { 
      nom: '', adresse: '', ville: '', code_postal: '', 
      responsable_id: this.isAdmin ? null : this.currentUserId 
    };
    this.isModalOpen = true;
  }

  /**
   * Soumet les données de la salle (création ou mise à jour) au backend.
   * Nettoie le payload pour ne conserver que les champs scalaires et garantir le typage du responsable.
   * @returns {void}
   */
  saveSalle(): void {
    if (!this.newSalle.nom || !this.newSalle.responsable_id) {
      alert("Le nom et le responsable sont obligatoires.");
      return;
    }

    const { id, responsable, created_at, updated_at, coaches, is_active, ...cleanData } = this.newSalle;
    const payload = { ...cleanData, responsable_id: Number(this.newSalle.responsable_id) };

    const request = this.editingSalleId 
      ? this.salleService.updateSalle(this.editingSalleId, payload)
      : this.salleService.createSalle(payload);

    request.subscribe({
      next: () => {
        alert(this.editingSalleId ? 'Mise à jour réussie ! ✨' : 'Structure créée ! 🏢');
        this.isModalOpen = false;
        this.loadData();
      },
      error: (err) => alert("Erreur : " + err.error?.message)
    });
  }

  /** --- GESTION DU STAFF (COACHS) --- **/

  /**
   * Ouvre la modale de gestion du personnel et calcule les listes de coachs (rattachés vs disponibles).
   * @param {any} salle La salle pour laquelle on gère le staff.
   */
  openStaffModal(salle: any): void {
    this.selectedSalle = salle;
    this.refreshStaffLists();
    this.isStaffModalOpen = true;
  }

  /**
   * Effectue un calcul différentiel entre tous les coachs du système et ceux de la salle
   * pour alimenter l'interface de recrutement.
   * @private
   */
  private refreshStaffLists(): void {
    if (!this.selectedSalle) return;

    this.currentStaff = this.selectedSalle.coaches || [];
    const staffIds = this.currentStaff.map(c => c.id);
    this.availableCoaches = this.allCoaches.filter(c => !staffIds.includes(c.id));
    
    this.cdr.detectChanges();
  }

  /**
   * Crée un lien d'affiliation entre un coach et la salle sélectionnée.
   * * @param {number} coachId Identifiant du coach à recruter.
   */
  assignCoach(coachId: number): void {
    this.salleService.addCoachToSalle(this.selectedSalle.id, coachId).subscribe({
      next: () => this.loadData(),
      error: (err) => alert("Erreur : " + err.error?.message)
    });
  }

  /**
   * Supprime le lien d'affiliation entre un coach et la salle sélectionnée après confirmation.
   * * @param {number} coachId Identifiant du coach à retirer.
   */
  removeCoach(coachId: number): void {
    if (!confirm("Voulez-vous vraiment retirer ce coach de l'équipe ?")) return;

    this.salleService.removeCoachFromSalle(this.selectedSalle.id, coachId).subscribe({
      next: () => this.loadData(),
      error: (err) => alert("Erreur lors de la suppression.")
    });
  }

  /**
   * Alterne l'état de visibilité/activité d'une salle (is_active).
   * Envoie le payload complet (sans relations) pour satisfaire les validateurs stricts du backend.
   * * @param {any} salle L'objet salle dont on veut changer le statut.
   */
  toggleStatus(salle: any): void {
    const newStatus = !salle.is_active;
    const confirmMsg = newStatus 
      ? `Réactiver la salle "${salle.nom}" ?` 
      : `Désactiver la salle "${salle.nom}" ?`;

    if (confirm(confirmMsg)) {
      const { id, responsable, coaches, created_at, updated_at, ...fullData } = salle;
      const payload = {
        ...fullData,
        is_active: newStatus,
        responsable_id: Number(salle.responsable_id)
      };

      this.salleService.updateSalle(salle.id, payload).subscribe({
        next: () => {
          salle.is_active = newStatus;
          alert(`Statut mis à jour : ${newStatus ? 'Actif' : 'Inactif'}`);
          this.cdr.detectChanges();
        },
        error: (err) => alert("Erreur de mise à jour du statut. Vérifiez la console.")
      });
    }
  }
}