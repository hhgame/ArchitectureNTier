import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService, Client } from '../../../../core/services/RequetesServices/client.service';
import jsPDF from 'jspdf';
import { SalleService } from '../../../../core/services/RequetesServices/salle.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant de gestion CRM pour les dossiers clients PulseFit.
 * * @description
 * Ce composant permet de lister les clients, de mettre à jour leurs profils sportifs,
 * de gérer leurs affectations (salles et coachs) et de créer de nouveaux comptes. 
 * Lors de la création, un mot de passe temporaire est généré par le backend et 
 * une fiche PDF de bienvenue peut être générée pour être remise au client.
 */
@Component({
  selector: 'app-admin-client-list',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './admin-client-list.html',
  styleUrl: './admin-client-list.scss'
})
export class AdminClientList implements OnInit {
  
  /** * Liste des clients synchronisée avec la base de données.
   * @type {Client[]} 
   */
  clients: Client[] = [];

  /** * État de chargement des requêtes HTTP (affiche un loader si `true`).
   * @type {boolean} 
   */
  loading: boolean = true;

  /** * Contrôle de l'affichage de la modale d'édition ou de création de client.
   * @type {boolean} 
   */
  isModalOpen: boolean = false;

  /** * Modèle de données lié au formulaire pour le client sélectionné ou en cours de création.
   * @type {any} 
   */
  currentClient: any = {};

  /** * Stocke le mot de passe temporaire reçu après la création réussie d'un compte (POST).
   * @type {string | undefined} 
   */
  temporaryPassword?: string;

  /** * Liste des salles disponibles, utilisée pour alimenter le menu déroulant d'affectation.
   * @type {any[]} 
   */
  salles: any[] = [];

  /** * Liste des coachs disponibles, filtrée depuis les utilisateurs, pour l'affectation.
   * @type {any[]} 
   */
  coaches: any[] = [];

  /**
   * Constructeur du composant AdminClientList.
   * * @param {ClientService} clientService Service de gestion des clients.
   * @param {ChangeDetectorRef} cdr Service pour forcer la détection des changements d'Angular.
   * @param {SalleService} salleService Service de gestion des salles.
   * @param {UserService} userService Service de gestion globale des utilisateurs.
   */
  constructor(
    private clientService: ClientService,
    private cdr: ChangeDetectorRef,
    private salleService: SalleService,
    private userService: UserService,
  ) {}

  /**
   * Méthode du cycle de vie Angular appelée à l'initialisation.
   * Charge la liste des clients ainsi que les dépendances (salles et coachs).
   */
  ngOnInit(): void {
    this.loadClients();
    this.loadDependencies();
  }

  /**
   * Charge les dépendances requises pour les menus déroulants de la modale :
   * la liste complète des salles et la liste des utilisateurs filtrée pour ne garder que les coachs (role_id === 2).
   */
  loadDependencies(): void {
    this.salleService.getSalles().subscribe(data => this.salles = data);
    this.userService.getAllUsers().subscribe(users => {
      this.coaches = users.filter((u: any) => u.role_id === 2);
    });
  }

  /**
   * Récupère la liste complète des clients depuis l'API et nettoie l'encodage des textes.
   * Les données (objectifs, pathologies, adresse, nom, prénom) sont décodées via `decodeUtf8`.
   */
  loadClients(): void {
    this.loading = true;
    this.clientService.getClients().subscribe({
      next: (data) => {
        this.clients = data.map(c => ({
          ...c,
          objectifs: this.decodeUtf8(c.objectifs),
          pathologies: this.decodeUtf8(c.pathologies),
          adresse: this.decodeUtf8(c.adresse),
          user: c.user ? {
            ...c.user,
            prenom: this.decodeUtf8(c.user.prenom),
            nom: this.decodeUtf8(c.user.nom)
          } : c.user,
          coach: c.coach, 
          salle: c.salle
        }));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });
  }

  /**
   * Initialise les données et ouvre la modale.
   * Si un client est fourni, passe en mode "Édition" en pré-remplissant le formulaire.
   * Sinon, passe en mode "Création" avec un formulaire vide.
   * * @param {Client} [client] - (Optionnel) Le client à modifier.
   */
  openModal(client?: Client): void {
    this.temporaryPassword = undefined;

    if (client) {
      this.currentClient = { 
        id: client.user_id,
        nom: client.user?.nom,
        prenom: client.user?.prenom,
        email: client.user?.email,
        telephone: client.telephone,
        adresse: client.adresse,
        niveau_sportif: client.niveau_sportif || 'debutant',
        objectifs: client.objectifs,
        pathologies: client.pathologies,
        rgpd_consent: true,
        salle_id: client.salle?.id || null, 
        coach_id: client.coach?.id || null 
      };
    } else {
      this.currentClient = { 
        nom: '', prenom: '', email: '', 
        telephone: '', adresse: '', 
        niveau_sportif: 'debutant', objectifs: '', pathologies: '',
        salle_id: null, coach_id: null 
      };
    }
    this.isModalOpen = true;
  }

  /**
   * Soumet les données du formulaire au backend.
   * Gère intelligemment la mise à jour (PATCH) si le client possède un `id`, 
   * ou la création (POST) s'il s'agit d'un nouveau compte.
   */
  saveClient(): void {
    if (this.currentClient.id) {
      const payload = {
        telephone: this.currentClient.telephone,
        adresse: this.currentClient.adresse,
        niveau_sportif: this.currentClient.niveau_sportif,
        objectifs: this.currentClient.objectifs,
        pathologies: this.currentClient.pathologies,
        salle_id: this.currentClient.salle_id ? Number(this.currentClient.salle_id) : null,
        coach_id: this.currentClient.coach_id ? Number(this.currentClient.coach_id) : null
      };

      this.clientService.updateClient(this.currentClient.id, payload).subscribe({
        next: () => {
          alert('Dossier mis à jour.');
          this.isModalOpen = false;
          this.loadClients();
        },
        error: (err) => alert("Erreur de mise à jour.")
      });

    } else {
      // Pour la création, on envoie tout l'objet (le DTO côté serveur gèrera salle_id et coach_id)
      const payload = {
        ...this.currentClient,
        salle_id: this.currentClient.salle_id ? Number(this.currentClient.salle_id) : null,
        coach_id: this.currentClient.coach_id ? Number(this.currentClient.coach_id) : null
      };

      this.clientService.createClient(payload).subscribe({
        next: (response) => {
          this.temporaryPassword = response.temporaryPassword;
          this.loadClients();
          alert(`Succès ! Un compte a été créé pour ${this.currentClient.prenom}.`);
        },
        error: (err) => alert("Erreur de création : " + (err.error?.message || 'Vérifiez les données'))
      });
    }
  }

  /**
   * Génère un document PDF contenant les identifiants et les informations de connexion du nouveau client.
   * Utilise la bibliothèque `jsPDF` pour concevoir une fiche d'onboarding professionnelle.
   */
  generateWelcomePDF(): void {
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString();

    // Design du header
    doc.setFillColor(59, 130, 246);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('PulseFit - Fiche de Bienvenue', 20, 25);

    // Corps du texte
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(12);
    doc.text(`Éditée le : ${date}`, 150, 50);
    
    doc.setFont('helvetica', 'bold');
    doc.text('Informations Client :', 20, 70);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nom : ${this.currentClient.nom} ${this.currentClient.prenom}`, 30, 80);
    doc.text(`Email : ${this.currentClient.email}`, 30, 90);

    // Bloc de connexion
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(20, 105, 170, 45, 'FD');
    
    doc.setFont('helvetica', 'bold');
    doc.text('Identifiants de connexion :', 30, 115);
    doc.setFont('helvetica', 'normal');
    doc.text(`Email : ${this.currentClient.email}`, 30, 135);
    doc.setTextColor(231, 76, 60);
    doc.setFont('helvetica', 'bold');
    doc.text(`Mot de passe temporaire : ${this.temporaryPassword}`, 30, 145);

    // Footer
    doc.setTextColor(148, 163, 184);
    doc.setFontSize(10);
    doc.text('Veuillez changer votre mot de passe dès votre première connexion.', 20, 280);

    doc.save(`Bienvenue_${this.currentClient.nom}.pdf`);
  }

  /**
   * Met à jour le statut du consentement RGPD du client via un appel API spécifique.
   */
  updateRgpd(): void {
    if (!this.currentClient.id) return;
    const payload = { consent: Boolean(this.currentClient.rgpd_consent) };
    
    this.clientService.updateRgpdConsent(this.currentClient.id, payload).subscribe({
      next: () => console.log('RGPD synchronisé.'),
      error: (err) => alert('Erreur RGPD : ' + err.error?.message)
    });
  }

  /**
   * Utilitaire privé pour décoder les chaînes de caractères UTF-8 mal formatées
   * en provenance de la base de données.
   * * @private
   * @param {string | undefined} str La chaîne de caractères à décoder.
   * @returns {string} La chaîne décodée correctement, ou la chaîne d'origine en cas d'erreur.
   */
  private decodeUtf8(str: string | undefined): string {
    if (!str) return '';
    try { 
      return decodeURIComponent(escape(str)); 
    } catch { 
      return str; 
    }
  }

  /**
   * Détermine la classe CSS (badge) à appliquer en fonction du niveau sportif du client.
   * * @param {string} niveau Le niveau sportif du client ('debutant', 'intermediaire', 'avance').
   * @returns {string} La classe CSS correspondante au niveau, ou une classe par défaut si non reconnu.
   */
  getNiveauBadge(niveau: string): string {
    const map: any = { 'debutant': 'badge-debutant', 'intermediaire': 'badge-inter', 'avance': 'badge-avance' };
    return map[niveau?.toLowerCase()] || 'badge-default';
  }
}