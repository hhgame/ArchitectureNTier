import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';
import { SalleService } from '../../../../core/services/RequetesServices/salle.service';

/**
 * Composant d'administration pour la supervision globale de l'Agenda.
 * * @description
 * Fournit un panneau de contrôle (CRUD) avancé pour la gestion des séances.
 * Permet d'assigner des coachs, de gérer les capacités, et d'ajouter/retirer 
 * des clients manuellement avec une mise à jour en temps réel de l'interface.
 * Intègre une correction automatique d'encodage UTF-8 pour les données serveur.
 */
@Component({
  selector: 'app-admin-event-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-event-list.html',
  styleUrl: './admin-event-list.scss'
})
export class AdminEventList implements OnInit {
  
  /** * Liste complète des séances affichées dans le tableau principal.
   * @type {any[]} 
   */
  events: any[] = [];
  
  /** * Liste des utilisateurs ayant le rôle Coach ou Admin, utilisée pour le menu déroulant d'assignation.
   * @type {any[]} 
   */
  coaches: any[] = []; 
  
  /** * Liste complète des clients, utilisée pour le menu déroulant d'ajout manuel à une séance.
   * @type {any[]} 
   */
  clients: any[] = []; 

  /** * Liste complète des salles, utilisée pour le menu déroulant d'affectation géographique.
   * @type {any[]} 
   */
  salles: any[] = [];
  
  /** * Indicateur de chargement pour afficher un état d'attente lors des appels API.
   * @type {boolean} 
   */
  loading: boolean = true;
  
  /** * État de visibilité de la modale d'édition/création (Panneau de Contrôle).
   * @type {boolean} 
   */
  isModalOpen: boolean = false;
  
  /** * Objet contenant les données de la séance actuellement en cours d'édition ou de création.
   * @type {any} 
   */
  currentEvent: any = {};
  
  /** * Modèle lié au menu déroulant pour stocker l'ID du client sélectionné avant son ajout à la séance.
   * @type {number | null} 
   */
  selectedClientToAdd: number | null = null;

  /**
   * Constructeur du composant AdminEventList.
   * * @param {EventService} eventService Service pour les appels API liés aux séances et réservations.
   * @param {UserService} userService Service pour récupérer la liste des coachs/admins.
   * @param {ClientService} clientService Service pour récupérer la liste des clients.
   * @param {SalleService} salleService Service pour récupérer la liste des salles disponibles.
   * @param {ChangeDetectorRef} cdr Service Angular pour forcer le rafraîchissement asynchrone de la vue.
   */
  constructor(
    private eventService: EventService, 
    private userService: UserService,
    private clientService: ClientService,
    private salleService: SalleService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Méthode du cycle de vie Angular déclenchée à l'initialisation.
   * Charge le tableau principal des séances et précharge les données des menus déroulants.
   * @returns {void}
   */
  ngOnInit(): void {
    this.loadEvents();
    this.loadDropdownData();
  }

  /**
   * Centralise le nettoyage de l'encodage (erreurs UTF-8 de la BDD) pour un événement et ses relations imbriquées.
   * Filtre également les réservations annulées pour ne garder que les clients actifs.
   * * @private
   * @param {any} e L'objet événement brut reçu de l'API.
   * @returns {any} L'objet événement formaté prêt pour l'interface.
   */
  private decodeEventData(e: any): any {
    const decoded = {
      ...e,
      titre: this.decodeUtf8(e.titre || e.title),
      description: this.decodeUtf8(e.description),
      lieu: this.decodeUtf8(e.lieu)
    };

    if (decoded.coach) {
      decoded.coach.prenom = this.decodeUtf8(decoded.coach.prenom);
      decoded.coach.nom = this.decodeUtf8(decoded.coach.nom);
    }

    // Filtrage STRICT des réservations annulées côté Frontend
    if (decoded.bookings && Array.isArray(decoded.bookings)) {
      decoded.bookings = decoded.bookings
        .filter((b: any) => b.statut !== 'ANNULE_CLIENT')
        .map((b: any) => ({
          ...b,
          client: b.client ? {
            ...b.client,
            prenom: this.decodeUtf8(b.client.prenom),
            nom: this.decodeUtf8(b.client.nom)
          } : b.client
        }));
    } else {
      decoded.bookings = []; 
    }
    
    return decoded;
  }

  /**
   * Récupère la liste globale des événements depuis le backend, applique la correction UTF-8
   * sur chaque ligne, et rafraîchit la vue.
   * @returns {void}
   */
  loadEvents(): void {
    this.loading = true;
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.events = data.map(e => this.decodeEventData(e));
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => this.loading = false
    });
  }

  /**
   * Charge de manière asynchrone les données nécessaires aux menus déroulants (Coachs, Clients, Salles) 
   * depuis leurs services respectifs et corrige l'encodage des noms/prénoms à la volée.
   * @returns {void}
   */
  loadDropdownData(): void {
    this.userService.getAllUsers().subscribe(users => {
      // 1 = Admin, 2 = Coach
      this.coaches = users.filter(u => u.role_id === 1 || u.role_id === 2);
      for(let coach of this.coaches) {
        coach.nom = this.decodeUtf8(coach?.nom);
        coach.prenom = this.decodeUtf8(coach?.prenom);
      }
    });

    this.clientService.getClients().subscribe(clients => {
      this.clients = clients.map(c => ({
        id: c.user_id, 
        prenom: this.decodeUtf8(c.user?.prenom || ''),
        nom: this.decodeUtf8(c.user?.nom || '')
      }));
    });

    this.salleService.getSalles().subscribe({
      next: (salles) => this.salles = salles,
      error: (err) => console.error("Erreur chargement des salles", err)
    });
  }

  /**
   * Calcule le taux de remplissage d'une séance (en pourcentage) pour animer la barre de progression UI.
   * * @param {any} event L'événement à évaluer.
   * @returns {number} Le pourcentage d'occupation de la séance (de 0 à 100).
   */
  getFillRate(event: any): number {
    if (!event.max_participants || event.max_participants === 0) return 0;
    const bookingsCount = event.bookings ? event.bookings.length : (event.current_bookings || 0);
    return (bookingsCount / event.max_participants) * 100;
  }

  /**
   * Ouvre le panneau de contrôle (Modale) pour créer ou éditer une séance.
   * Formate également les dates UTC pour qu'elles s'affichent correctement dans les inputs natifs HTML `<input type="datetime-local">`.
   * * @param {any} [event] (Optionnel) Les données de la séance à éditer. Si non fourni, initialise une structure vide pour la création.
   * @returns {void}
   */
  openModal(event?: any): void {
    if (event) {
      // 💡 CORRECTION : On appelle l'API pour récupérer les détails complets (avec les clients)
      this.eventService.getEventById(event.id).subscribe({
        next: (data) => {
          this.currentEvent = this.decodeEventData(data);
          this.currentEvent.start_time = this.formatDateForInput(this.currentEvent.start_time);
          this.currentEvent.end_time = this.formatDateForInput(this.currentEvent.end_time);
          
          this.selectedClientToAdd = null;
          this.isModalOpen = true;
          this.cdr.detectChanges();
        },
        error: () => alert('Erreur lors de la récupération des détails de la séance.')
      });
    } else {
      // Mode Création (Rien ne change ici)
      this.currentEvent = { 
        titre: '', type_event: 'seance_collective', 
        max_participants: 10, start_time: '', end_time: '', lieu: '', coach_id: null, bookings: []
      };
      this.selectedClientToAdd = null;
      this.isModalOpen = true;
    }
  }

  /**
   * Sauvegarde les modifications ou insère la nouvelle séance via l'API.
   * Construit un payload stricte (whitelist) pour éviter d'envoyer des données corrompues au backend.
   * Ne ferme pas la modale en cas de création réussie afin de permettre l'ajout immédiat de participants.
   * @returns {void}
   */
  saveEvent(): void {
    // 1. On crée un Payload propre (Whitelist frontend)
    const payload: any = {
      titre: this.currentEvent.titre,
      description: this.currentEvent.description,
      type_event: this.currentEvent.type_event,
      start_time: this.currentEvent.start_time,
      end_time: this.currentEvent.end_time,
      lieu: this.currentEvent.lieu,
      salle_id: this.currentEvent.salle_id ? Number(this.currentEvent.salle_id) : undefined,
      max_participants: Number(this.currentEvent.max_participants || 0),
      // On envoie coach_id uniquement s'il est défini
      coach_id: this.currentEvent.coach_id ? Number(this.currentEvent.coach_id) : undefined
    };

    // 2. On choisit la méthode selon la présence de l'ID (Update PATCH ou Create POST)
    const request = this.currentEvent.id 
      ? this.eventService.updateEvent(this.currentEvent.id, payload)
      : this.eventService.createEvent(payload);

    request.subscribe({
      next: (savedEvent) => {
        if (!this.currentEvent.id && savedEvent && savedEvent.id) {
            this.currentEvent.id = savedEvent.id; 
            alert("Séance créée. Vous pouvez maintenant y inscrire des clients.");
        } else {
            alert("Modifications enregistrées avec succès.");
        }
        this.loadEvents(); 
      },
      error: (err) => alert("Erreur de sauvegarde : " + (err.error?.message || 'Erreur API'))
    });
  }

  /**
   * Supprime complètement une séance de la base de données après confirmation de l'administrateur.
   * (Déclenche les règles SQL CASCADE si des réservations y sont liées).
   * * @param {Event} eventObj L'événement DOM natif du clic (utilisé pour bloquer la propagation vers l'ouverture de la modale).
   * @param {number} id L'ID technique de la séance à supprimer.
   * @returns {void}
   */
  deleteEvent(eventObj: Event, id: number): void {
    eventObj.stopPropagation();
    if (confirm('⚠️ Supprimer définitivement cette séance ? Toutes les réservations associées seront annulées.')) {
      this.eventService.deleteEvent(id).subscribe({ next: () => this.loadEvents() });
    }
  }

  /**
   * Retire un participant ciblé de la séance en cours d'édition (Désinscription via l'API).
   * * @param {number} bookingId L'ID technique de la réservation à supprimer.
   * @returns {void}
   */
  removeParticipant(bookingId: number): void {
    if (confirm("Retirer ce client de la séance ?")) {
      this.eventService.removeBooking(this.currentEvent.id, bookingId).subscribe({
        next: () => {
          this.refreshCurrentEventModal(); 
        },
        error: (err) => alert("Erreur : " + (err.error?.message || 'Impossible de retirer le participant'))
      });
    }
  }

  /**
   * Ajoute le client (sélectionné dans le menu déroulant `selectedClientToAdd`) à la séance en cours d'édition.
   * Affiche une alerte de protection si l'administrateur tente d'ajouter un participant à une séance non encore sauvegardée en base.
   * @returns {void}
   */
  addParticipant(): void {
    if (!this.selectedClientToAdd) return;
    if (!this.currentEvent.id) {
      alert("Veuillez d'abord sauvegarder la séance une première fois avant d'y inscrire des clients.");
      return;
    }

    this.eventService.addBookingAdmin(this.currentEvent.id, Number(this.selectedClientToAdd)).subscribe({
      next: () => {
        this.selectedClientToAdd = null;
        this.refreshCurrentEventModal(); 
      },
      error: (err) => alert("Erreur : " + (err.error?.message || 'Impossible d\'ajouter le client'))
    });
  }

  /**
   * Recharge silencieusement les données de la séance actuellement ouverte dans la modale.
   * Utile pour rafraîchir la liste des participants immédiatement après un ajout ou retrait sans fermer l'interface utilisateur.
   * @private
   * @returns {void}
   */
  private refreshCurrentEventModal(): void {
    this.eventService.getEventById(this.currentEvent.id).subscribe(data => {
      this.currentEvent = this.decodeEventData(data);
      this.currentEvent.start_time = this.formatDateForInput(this.currentEvent.start_time);
      this.currentEvent.end_time = this.formatDateForInput(this.currentEvent.end_time);
      this.loadEvents(); 
    });
  }

  /**
   * Répare les problèmes d'encodage courants lors du transit HTTP (ex: "JoÃ«l" devient "Joël").
   * * @param {string} str La chaîne corrompue à décoder.
   * @returns {string} La chaîne corrigée ou la chaîne originale si le processus échoue.
   */
  public decodeUtf8(str: string): string {
    if (!str) return '';
    try { return decodeURIComponent(escape(str)); } catch { return str; }
  }

  /**
   * Formate une chaîne de date ISO (UTC) au format strict requis par le navigateur 
   * pour l'élément HTML `<input type="datetime-local">`.
   * * @private
   * @param {string} dateString La date au format ISO venant de la base de données.
   * @returns {string} La date stringifiée au format local 'YYYY-MM-DDTHH:mm'.
   */
  private formatDateForInput(dateString: string): string {
    const d = new Date(dateString);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  /**
   * Convertit l'énumération technique du type de séance (ex: 'seance_collective')
   * en un libellé textuel esthétique enrichi d'un émoji pour l'interface utilisateur.
   * * @param {string} type La valeur technique du type d'événement.
   * @returns {string} Le libellé formaté (ex: '👥 Collective').
   */
  getTypeLabel(type: string): string {
    const labels: any = { 
      'seance_collective': '👥 Collective', 
      'seance_individuelle': '👤 Individuelle', 
      'indisponibilite': '⛔ Indisponibilité' 
    };
    return labels[type] || type;
  }
}