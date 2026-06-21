import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant Master Admin pour la gestion centralisée des Utilisateurs.
 * * @description
 * Fournit une interface d'administration permettant de :
 * - Lister et rechercher tous les comptes de la plateforme.
 * - Créer de nouveaux utilisateurs (Coachs, Clients, Responsables, etc.) manuellement.
 * - Modifier les informations (Email, Nom, Prénom, Rôle, Ville) via une édition "inline" (directement dans le tableau).
 * - Supprimer définitivement un utilisateur de la base de données.
 */
@Component({
  selector: 'app-admin-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './admin-user-list.html',
  styleUrl: './admin-user-list.scss'
})
export class AdminUserList implements OnInit {
  
  /** * Liste complète de tous les utilisateurs récupérés depuis l'API.
   * @type {any[]} 
   */
  users: any[] = [];

  /** * Liste des utilisateurs filtrée par la barre de recherche (affichée dans le tableau).
   * @type {any[]} 
   */
  filteredUsers: any[] = [];

  /** * Terme de recherche saisi par l'administrateur.
   * @type {string} 
   */
  searchTerm: string = '';

  /** * Indicateur d'état de chargement global du composant.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Identifiant de l'utilisateur actuellement en cours d'édition "inline" dans le tableau.
   * Vaut `null` si aucune ligne n'est en mode édition.
   * @type {number | null} 
   */
  editingUserId: number | null = null;

  /** * Contrôle l'ouverture et la fermeture de la modale de création d'utilisateur.
   * @type {boolean} 
   */
  isModalOpen: boolean = false;

  /** * Objet contenant les données liées au formulaire de création d'un nouvel utilisateur.
   * @type {any} 
   */
  newUser: any = {};

  /** * Dictionnaire des rôles disponibles sous forme de tableau.
   * Permet d'itérer facilement dans les menus déroulants HTML (`<select>`) 
   * et de résoudre le nom du rôle à partir de son ID technique.
   * @type {Array<{id: number, label: string}>} 
   */
  rolesList = [
    { id: 1, label: 'ADMIN' },
    { id: 2, label: 'COACH' },
    { id: 3, label: 'CLIENT' },
    { id: 4, label: 'PROSPECT' },
    { id: 5, label: 'RESPONSABLE' }
  ];

  /**
   * Constructeur du composant AdminUserList.
   * * @param {UserService} userService Service gérant les appels API liés aux comptes utilisateurs.
   * @param {ChangeDetectorRef} cdr Service Angular permettant de forcer le rafraîchissement de la vue.
   */
  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Déclenche le premier chargement de la liste des utilisateurs.
   */
  ngOnInit(): void {
    this.loadUsers();
  }

  /**
   * Récupère la liste globale des utilisateurs depuis le backend.
   * Applique également une correction d'encodage (UTF-8) sur les noms et prénoms.
   * @returns {void}
   */
  loadUsers(): void {
    this.loading = true;
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.filteredUsers = data;
        
        // Correction de l'encodage des caractères spéciaux pour l'affichage
        for(let user of this.filteredUsers) {
          user.nom = this.decodeUtf8(user?.nom);
          user.prenom = this.decodeUtf8(user?.prenom);
        }

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur API Admin:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Filtre la liste des utilisateurs affichés en fonction de la saisie 
   * dans la barre de recherche (sur l'email, le nom ou le prénom).
   * @returns {void}
   */
  filterUsers(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(u => 
      u.email.toLowerCase().includes(term) || 
      u.nom.toLowerCase().includes(term) ||
      u.prenom.toLowerCase().includes(term)
    );
  }

  /**
   * Traduit un ID de rôle en un libellé lisible pour l'humain.
   * * @param {number} roleId L'identifiant technique du rôle (ex: 1, 2, 3).
   * @returns {string} Le libellé correspondant (ex: 'ADMIN', 'COACH') ou 'INCONNU'.
   */
  getRoleLabel(roleId: number): string {
    const role = this.rolesList.find(r => r.id === roleId);
    return role ? role.label : 'INCONNU';
  }

  /**
   * Active le mode édition (Inline Edit) pour une ligne spécifique du tableau.
   * * @param {any} user L'objet utilisateur sélectionné.
   * @returns {void}
   */
  startEdit(user: any): void {
    this.editingUserId = user.id;
  }

  /**
   * Annule le mode édition en cours et recharge les données originales 
   * pour effacer les modifications non sauvegardées.
   * @returns {void}
   */
  cancelEdit(): void {
    this.editingUserId = null;
    this.loadUsers(); 
  }

  /**
   * Envoie au backend les modifications d'un utilisateur édité dans le tableau.
   * S'assure de typer correctement l'identifiant du rôle.
   * * @param {any} user L'objet utilisateur contenant les nouvelles valeurs.
   * @returns {void}
   */
  saveUpdate(user: any): void {
    this.loading = true; 
    const updateData = { 
      email: user.email, 
      nom: user.nom, 
      prenom: user.prenom,
      role_id: Number(user.role_id),
      ville: user.ville,      
      code_postal: user.code_postal 
    };

    this.userService.updateUser(user.id, updateData).subscribe({
      next: () => {
        this.editingUserId = null;
        this.loadUsers();
        alert('Utilisateur mis à jour ✅');
      },
      error: () => {
        this.loading = false;
        alert('Erreur lors de la mise à jour ❌');
      }
    });
  }

  /**
   * Ouvre la modale de création d'utilisateur et initialise un objet vierge 
   * avec des valeurs par défaut (ex: `role_id: 3` pour "Client").
   * @returns {void}
   */
  openCreateUserModal(): void {
    this.newUser = {
      nom: '',
      prenom: '',
      email: '',
      password: '',
      role_id: 3,
      ville: '',       
      code_postal: ''  
    };
    this.isModalOpen = true;
  }

  /**
   * Valide le formulaire de création et envoie le payload au backend.
   * Applique un typage strict (`Number()`) pour le rôle afin d'éviter des erreurs de validation (400).
   * @returns {void}
   */
  saveNewUser(): void {
    if (!this.newUser.email || !this.newUser.password) {
      alert("L'email et le mot de passe sont obligatoires.");
      return;
    }

    this.loading = true;
    
    // On s'assure que les données correspondent au CreateUserDto du backend
    const payload = {
      nom: this.newUser.nom,
      prenom: this.newUser.prenom,
      email: this.newUser.email,
      password: this.newUser.password,
      role_id: Number(this.newUser.role_id), // Envoi de role_id (numérique)
      ville: this.newUser.ville,
      code_postal: this.newUser.code_postal
    };

    this.userService.createUser(payload).subscribe({
      next: () => {
        this.isModalOpen = false;
        this.loadUsers();
        alert('Nouvel utilisateur créé avec succès 🎉');
      },
      error: (err) => {
        this.loading = false;
        // Affiche l'erreur détaillée pour débugger si besoin
        alert('Erreur de création : ' + (err.error?.message || 'Vérifiez les données'));
      }
    });
  }

  /**
   * Supprime définitivement un compte utilisateur après confirmation de l'administrateur.
   * Attention : cela déclenchera d'éventuelles suppressions en cascade en base de données.
   * * @param {number} id L'identifiant technique de l'utilisateur à supprimer.
   * @param {string} nom Le nom de l'utilisateur (utilisé pour la boîte de dialogue).
   * @returns {void}
   */
  deleteUser(id: number, nom: string): void {
    if (confirm(`⚠️ DANGER : Supprimer DÉFINITIVEMENT l'utilisateur ${nom} ?`)) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          alert('Utilisateur supprimé');
          this.loadUsers();
        },
        error: () => alert('Erreur lors de la suppression')
      });
    }
  }

  /**
   * Répare les problèmes d'encodage courants lors du transit HTTP (ex: "JoÃ«l" devient "Joël").
   * * @param {string} str La chaîne corrompue à décoder.
   * @returns {string} La chaîne corrigée ou la chaîne originale si le processus échoue.
   * @private
   */
  public decodeUtf8(str: string): string {
    if (!str) return '';
    try { 
      return decodeURIComponent(escape(str)); 
    } catch { 
      return str; 
    }
  }
}