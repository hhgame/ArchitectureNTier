import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { SalleService } from '../../../../core/services/RequetesServices/salle.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant de gestion de l'équipe pour le Responsable de salle.
 * * @description
 * Permet au responsable de superviser son effectif de coachs. 
 * Fonctionnalités incluses :
 * - Visualisation de l'équipe et filtrage dynamique.
 * - Recrutement de nouveaux coachs avec génération sécurisée de mot de passe.
 * - Gestion des affectations multi-salles (Affiliation).
 * - Suppression en cascade des collaborateurs (Licenciement).
 */
@Component({
  selector: 'app-responsable-coach-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './responsable-coach-list.html',
  styleUrl: './responsable-coach-list.scss'
})
export class ResponsableCoachList implements OnInit {
  
  /** * Liste complète des coachs de l'équipe récupérée depuis le serveur.
   * @type {any[]} 
   */
  team: any[] = [];

  /** * Liste des salles sous la responsabilité de l'utilisateur connecté.
   * @type {any[]} 
   */
  mySalles: any[] = [];

  /** * Indicateur d'état de chargement global du composant.
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle l'affichage de la modale de création/édition.
   * @type {boolean} 
   */
  isModalOpen: boolean = false;

  /** * Terme de recherche saisi par l'utilisateur pour filtrer l'équipe.
   * @type {string} 
   */
  searchQuery: string = '';

  /** * Identifiant du coach en cours de modification. Vaut `null` en mode création.
   * @type {number | null} 
   */
  editingCoachId: number | null = null;

  /** * Copie des identifiants des salles affectées au coach avant modification (pour calcul différentiel).
   * @type {number[]} 
   */
  originalSallesIds: number[] = []; 

  /** * Modèle de données lié au formulaire pour le coach sélectionné ou en création.
   * @type {any} 
   */
  currentCoach: any = {
    prenom: '',
    nom: '',
    email: '',
    salle_id: null,
    assignedSallesIds: []
  };

  /** --- VARIABLES DE SÉCURITÉ ET CRYPTOGRAPHIE VISUELLE --- */
  
  /** * Mot de passe réel généré aléatoirement par le système pour les nouveaux comptes.
   * @private
   */
  private systemGeneratedPassword = '';
  
  /** * Chaîne de caractères affichée dans l'interface (masquée par défaut).
   * @type {string} 
   */
  displayPassword: string = '••••••••••••';

  /** * État de visibilité du mot de passe en clair.
   * @type {boolean} 
   */
  showPassword: boolean = false;

  /** * Verrou d'animation pendant la séquence de décryptage "Matrix".
   * @type {boolean} 
   */
  isDecrypting: boolean = false;

  /**
   * Constructeur du composant ResponsableCoachList.
   * * @param {SalleService} salleService Service pour la gestion des structures et affiliations.
   * @param {UserService} userService Service pour la gestion des comptes utilisateurs.
   * @param {ChangeDetectorRef} cdr Service pour forcer la détection des changements (animations).
   */
  constructor(
    private salleService: SalleService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Initialisation du composant : chargement de l'équipe et des salles.
   */
  ngOnInit(): void {
    this.loadInitialData();
  }

  /**
   * Charge les données initiales de l'équipe et des structures via les services métier.
   */
  loadInitialData(): void {
    this.loading = true;
    this.salleService.getMyTeam().subscribe({
      next: (coaches) => {
        this.team = coaches;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Erreur d'extraction de l'équipe", err);
        this.loading = false;
      }
    });

    this.salleService.getSalles().subscribe(salles => {
      this.mySalles = salles;
    });
  }

  /**
   * Getter dynamique filtrant l'équipe en fonction de la saisie utilisateur.
   * Recherche par nom, prénom ou email.
   * @returns {any[]} Liste filtrée des coachs.
   */
  get filteredTeam(): any[] {
    return this.team.filter(c => 
      c.prenom.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      c.nom.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }

  /**
   * 🔒 Générateur de mot de passe sécurisé.
   * Garantit la présence d'au moins une majuscule, une minuscule, un chiffre et un caractère spécial.
   * * @private
   * @param {number} length Longueur souhaitée du mot de passe (défaut 12).
   * @returns {string} Le mot de passe généré.
   */
  private generateRandomPassword(length: number = 12): string {
    const uppers = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowers = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const specials = '!@#$%&*?';
    
    const allChars = uppers + lowers + numbers + specials;
    let password = '';
    
    password += uppers[Math.floor(Math.random() * uppers.length)];
    password += lowers[Math.floor(Math.random() * lowers.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += specials[Math.floor(Math.random() * specials.length)];
    
    for (let i = password.length; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    return password.split('').sort(() => 0.5 - Math.random()).join('');
  }

  /**
   * Prépare et ouvre la modale en mode "Recrutement" (Création).
   * Génère un nouveau mot de passe système.
   */
  openCreateModal(): void {
    this.editingCoachId = null;
    this.systemGeneratedPassword = this.generateRandomPassword(14);
    this.showPassword = false;
    this.isDecrypting = false;
    this.displayPassword = '••••••••••••••';

    this.currentCoach = { 
      prenom: '', nom: '', email: '', 
      salle_id: null, assignedSallesIds: [] 
    };
    this.isModalOpen = true;
  }

  /**
   * Prépare et ouvre la modale en mode "Modification".
   * Clone les affectations actuelles pour permettre une annulation ou une mise à jour différentielle.
   * @param {any} coach Les données du coach à modifier.
   */
  openEditModal(coach: any): void {
    this.editingCoachId = coach.id;
    this.originalSallesIds = coach.salles ? coach.salles.map((s: any) => s.id) : [];
    
    this.currentCoach = { 
      prenom: coach.prenom, 
      nom: coach.nom, 
      email: coach.email,
      assignedSallesIds: [...this.originalSallesIds]
    };
    this.isModalOpen = true;
  }

  /**
   * Gère l'animation de décryptage visuel du mot de passe.
   * Utilise un intervalle pour afficher des caractères aléatoires avant de révéler le mot de passe réel.
   */
  togglePasswordVisibility(): void {
    if (this.isDecrypting) return;

    if (this.showPassword) {
      this.showPassword = false;
      this.displayPassword = '••••••••••••••';
    } else {
      this.showPassword = true;
      this.isDecrypting = true;
      
      const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*?';
      let iterations = 0;
      const maxIterations = 20;
      const targetPassword = this.systemGeneratedPassword;

      const interval = setInterval(() => {
        this.displayPassword = targetPassword.split('').map((char, index) => {
          if (index < iterations / 1.5) return targetPassword[index];
          return characters[Math.floor(Math.random() * characters.length)];
        }).join('');

        iterations++;
        this.cdr.detectChanges();

        if (iterations >= maxIterations) {
          clearInterval(interval);
          this.displayPassword = targetPassword;
          this.isDecrypting = false;
          this.cdr.detectChanges();
        }
      }, 40);
    }
  }

  /**
   * Ajoute ou retire une salle de la liste des affectations temporaires du coach.
   * @param {number} salleId L'identifiant de la structure.
   */
  toggleSalle(salleId: number): void {
    const index = this.currentCoach.assignedSallesIds.indexOf(salleId);
    if (index > -1) {
      this.currentCoach.assignedSallesIds.splice(index, 1);
    } else {
      this.currentCoach.assignedSallesIds.push(salleId);
    }
  }

  /**
   * Soumet les données au serveur.
   * En mode édition : met à jour le profil et synchronise les affiliations (Ajout/Retrait).
   * En mode création : crée le compte avec le mot de passe généré et définit la salle principale.
   */
  saveCoach(): void {
    if (!this.currentCoach.prenom || !this.currentCoach.nom || !this.currentCoach.email) {
      alert("Veuillez remplir les informations obligatoires (Nom, Prénom, Email).");
      return;
    }

    if (this.editingCoachId) {
      const payload = { prenom: this.currentCoach.prenom, nom: this.currentCoach.nom, email: this.currentCoach.email };

      this.userService.updateUser(this.editingCoachId, payload).subscribe({
        next: () => {
          const toAdd = this.currentCoach.assignedSallesIds.filter((id: number) => !this.originalSallesIds.includes(id));
          const toRemove = this.originalSallesIds.filter((id: number) => !this.currentCoach.assignedSallesIds.includes(id));

          const affiliationReqs: any[] = [];
          toAdd.forEach((sId: number) => affiliationReqs.push(this.salleService.addCoachToSalle(sId, this.editingCoachId!)));
          toRemove.forEach((sId: number) => affiliationReqs.push(this.salleService.removeCoachFromSalle(sId, this.editingCoachId!)));

          if (affiliationReqs.length > 0) {
            forkJoin(affiliationReqs).subscribe({
              next: () => {
                alert("Profil et affectations mis à jour ! ✨");
                this.isModalOpen = false;
                this.loadInitialData();
              }
            });
          } else {
            alert("Profil mis à jour ! ✨");
            this.isModalOpen = false;
            this.loadInitialData();
          }
        },
        error: (err) => alert("Erreur lors de la modification : " + (err.error?.message || "Erreur réseau"))
      });

    } else {
      if (!this.currentCoach.salle_id) {
        alert("Une affectation initiale à une salle est obligatoire.");
        return;
      }

      const { salle_id, assignedSallesIds, ...userData } = this.currentCoach;
      const userPayload = { ...userData, password: this.systemGeneratedPassword, role_id: 2 };

      this.userService.createUser(userPayload).subscribe({
        next: (user) => {
          this.salleService.addCoachToSalle(salle_id, user.id).subscribe({
            next: () => {
              alert("Collaborateur recruté et affecté avec succès ! ✨");
              this.isModalOpen = false;
              this.loadInitialData();
            }
          });
        },
        error: (err) => alert("Erreur lors de la création : " + (err.error?.message || "Données invalides"))
      });
    }
  }

  /**
   * Procède au retrait définitif d'un collaborateur (Hard Delete).
   * Affiche un avertissement concernant les suppressions en cascade (offres, séances, contrats).
   * @param {number} coachId Identifiant de l'utilisateur à supprimer.
   */
  deleteCoach(coachId: number): void {
    if (confirm("⚠️ AVERTISSEMENT ⚠️\n\nVoulez-vous vraiment supprimer définitivement ce coach ?\nCette action entraînera la suppression en cascade de toutes ses offres, ses contrats clients liés, et ses séances.\n\nCette action est IRRÉVERSIBLE.")) {
      
      this.userService.deleteUser(coachId).subscribe({
        next: () => {
          alert("Le coach a été retiré des effectifs avec succès.");
          this.loadInitialData(); 
        },
        error: (err) => {
          console.error("Erreur de suppression :", err);
          alert("Une erreur est survenue lors de la suppression. Veuillez réessayer.");
        }
      });
    }
  }
}