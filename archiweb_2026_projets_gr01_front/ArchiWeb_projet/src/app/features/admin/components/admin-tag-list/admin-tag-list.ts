import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TagService } from '../../../../core/services/RequetesServices/tag.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant Master Admin pour la gestion des Tags CRM.
 * * @description 
 * Ce composant permet à l'administrateur de gérer la taxonomie et la segmentation des clients.
 * Il gère la création de nouveaux tags personnalisés (couleur, libellé), 
 * leur assignation dynamique aux profils clients (toggle), et leur suppression en cascade.
 */
@Component({
  selector: 'app-admin-tag-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './admin-tag-list.html',
  styleUrl: './admin-tag-list.scss'
})
export class AdminTagList implements OnInit {
  
  /** * Liste complète de tous les tags récupérés depuis l'API.
   * @type {any[]} 
   */
  tags: any[] = [];

  /** * Liste des tags filtrée par la barre de recherche (affichée dans le tableau).
   * @type {any[]} 
   */
  filteredTags: any[] = [];
  
  /** * Liste globale des clients (utilisateurs avec role_id === 3), utilisée pour la modale d'assignation.
   * @type {any[]} 
   */
  clients: any[] = [];

  /** * Liste globale des coachs/admins (utilisateurs avec role_id 1 ou 2), utilisée pour définir le propriétaire du tag.
   * @type {any[]} 
   */
  coaches: any[] = [];

  /** * Indicateur d'état de chargement pour afficher un spinner pendant les requêtes réseau.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Terme de recherche saisi par l'utilisateur pour filtrer la liste des tags.
   * @type {string} 
   */
  searchTerm: string = '';

  /** * Contrôle la visibilité de la modale de création d'un nouveau tag.
   * @type {boolean} 
   */
  isCreateModalOpen: boolean = false;

  /** * Contrôle la visibilité de la modale permettant d'assigner/retirer un tag aux clients.
   * @type {boolean} 
   */
  isAssignModalOpen: boolean = false;

  /** * Modèle de données stockant les informations du tag en cours de création.
   * Initialisé par défaut avec une couleur bleue (#3b82f6).
   * @type {any} 
   */
  newTag: any = { nom: '', couleur: '#3b82f6', coach_id: null };

  /** * Contient les données détaillées du tag actuellement sélectionné pour l'assignation des clients.
   * @type {any | null} 
   */
  selectedTag: any = null;

  /**
   * Constructeur du composant AdminTagList.
   * * @param {TagService} tagService Service gérant les appels API liés aux opérations sur les tags (CRUD et Assignation).
   * @param {UserService} userService Service gérant les appels API liés aux utilisateurs (récupération des coachs et clients).
   * @param {ChangeDetectorRef} cdr Service Angular permettant de forcer le rafraîchissement de la vue.
   */
  constructor(
    private tagService: TagService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Lance le chargement global de toutes les données nécessaires à la page (Tags et Utilisateurs).
   */
  ngOnInit(): void {
    this.loadAllData();
  }

  /**
   * Charge la liste des tags et la liste globale des utilisateurs depuis le backend.
   * Filtre et sépare les utilisateurs en deux listes distinctes : `coaches` et `clients`.
   * Gère la fin du chargement et le rafraîchissement de la modale d'assignation si elle est ouverte.
   * @returns {void}
   */
  loadAllData(): void {
    this.loading = true;

    // 1. Récupération des tags
    this.tagService.getTags().subscribe({
      next: (data) => {
        this.tags = data;
        this.filteredTags = [...this.tags];
        this.refreshSelectedTagIfNeeded();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });

    // 2. Récupération des utilisateurs pour séparer Coachs et Clients
    this.userService.getAllUsers().subscribe(users => {
      this.coaches = users.filter(u => u.role_id === 1 || u.role_id === 2);
      this.clients = users.filter(u => u.role_id === 3); // Ajustez l'ID selon votre rôle Client
    });
  }

  /**
   * Filtre dynamiquement la liste des tags affichés en fonction du texte saisi 
   * dans la barre de recherche (recherche insensible à la casse sur le nom du tag).
   * @returns {void}
   */
  onSearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    this.filteredTags = this.tags.filter(t => t.nom?.toLowerCase().includes(term));
  }

  // --- CRÉATION DE TAG ---

  /**
   * Ouvre la modale de création et réinitialise le formulaire `newTag` avec ses valeurs par défaut.
   * @returns {void}
   */
  openCreateModal(): void {
    this.newTag = { nom: '', couleur: '#3b82f6', coach_id: null };
    this.isCreateModalOpen = true;
  }

  /**
   * Valide et sauvegarde le nouveau tag en base de données via l'API.
   * Applique un typage strict (`Number()`) sur l'ID du coach pour respecter le DTO NestJS.
   * @returns {void}
   */
  saveTag(): void {
    if (!this.newTag.nom || !this.newTag.coach_id) {
      alert("Le nom du tag et le coach propriétaire sont obligatoires.");
      return;
    }

    const payload = {
      libelle: this.newTag.nom,
      couleur: this.newTag.couleur,
      coach_id: Number(this.newTag.coach_id)
    };

    this.tagService.createTag(payload).subscribe({
      next: () => {
        alert("Tag créé avec succès !");
        this.isCreateModalOpen = false;
        this.loadAllData();
      },
      error: (err) => alert("Erreur lors de la création : " + (err.error?.message || "Action impossible"))
    });
  }

  // --- ASSIGNATION DES CLIENTS ---

  /**
   * Ouvre la modale d'assignation pour gérer la liste des clients rattachés à un tag spécifique.
   * * @param {any} tag L'objet tag sélectionné par l'administrateur.
   * @returns {void}
   */
  openAssignModal(tag: any): void {
    this.selectedTag = tag;
    this.isAssignModalOpen = true;
  }

  /**
   * Vérifie si un client spécifique possède actuellement le tag ouvert dans la modale d'assignation.
   * Utilisé pour cocher/décocher visuellement la checkbox dans l'interface.
   * * @param {number} clientId L'identifiant technique du client à vérifier.
   * @returns {boolean} `true` si le client possède le tag, `false` sinon.
   */
  clientHasTag(clientId: number): boolean {
    if (!this.selectedTag || !this.selectedTag.clients) return false;
    return this.selectedTag.clients.some((c: any) => c.id === clientId);
  }

  /**
   * Fonction Toggle (Interrupteur) : Ajoute le tag au client s'il ne l'a pas, 
   * ou le retire s'il le possède déjà.
   * Effectue un appel API distinct (POST ou DELETE) en fonction de l'état actuel.
   * * @param {any} client L'objet client sur lequel on clique dans la liste.
   * @returns {void}
   */
  toggleClientTag(client: any): void {
    const hasTag = this.clientHasTag(client.id);

    if (hasTag) {
      // DELETE /api/tags/{tagId}/client/{clientId}
      this.tagService.removeTagFromClient(this.selectedTag.id, client.id).subscribe({
        next: () => this.loadAllData(), // Recharge pour mettre à jour la liste des clients du tag
        error: () => alert("Erreur lors du retrait du tag.")
      });
    } else {
      // POST /api/tags/{tagId}/client/{clientId}
      this.tagService.assignTagToClient(this.selectedTag.id, client.id).subscribe({
        next: () => this.loadAllData(),
        error: () => alert("Erreur lors de l'assignation du tag.")
      });
    }
  }

  /**
   * Met à jour l'objet `selectedTag` après un rechargement asynchrone des données (`loadAllData`).
   * Cela permet de garder la liste des clients du tag synchronisée dans la modale d'assignation
   * (sans que la modale ne se ferme ou n'affiche des données obsolètes).
   * @returns {void}
   */
  refreshSelectedTagIfNeeded(): void {
    if (this.selectedTag) {
      this.selectedTag = this.tags.find(t => t.id === this.selectedTag.id) || this.selectedTag;
    }
  }

  // --- SUPPRESSION ---

  /**
   * Supprime définitivement un tag de la base de données après confirmation de l'administrateur.
   * Grâce aux règles de suppression en cascade de la base de données, ce tag sera 
   * automatiquement et instantanément retiré des profils de tous les clients qui le possédaient.
   * * @param {Event} event L'événement JavaScript de clic (pour stopper la propagation).
   * @param {number} id L'identifiant technique du tag à supprimer.
   * @returns {void}
   */
  deleteTag(event: Event, id: number): void {
    event.stopPropagation();
    // Avertissement de suppression en cascade
    const warning = "⚠️ WARNING : La suppression de ce tag est définitive.\n\nIl sera automatiquement retiré du profil de tous les clients qui le possèdent (Suppression en cascade). Confirmez-vous cette action ?";
    
    if (confirm(warning)) {
      this.tagService.deleteTag(id).subscribe({
        next: () => {
          alert("Tag supprimé définitivement.");
          this.loadAllData();
        },
        error: () => alert("Erreur serveur lors de la suppression.")
      });
    }
  }
}