import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import { SalleService } from '../../../../core/services/RequetesServices/salle.service';
import { UserService } from '../../../../core/services/RequetesServices/user.service';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventClickArg, DateSelectArg } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

/**
 * Composant de gestion avancée du planning pour le Responsable (Vue Calendrier Interactif).
 * * @description
 * Ce composant offre une vue "Tour de contrôle" sur l'agenda des salles gérées par le responsable.
 * * **Corrections et améliorations apportées :**
 * - Détection de changement forcée (ChangeDetectorRef) pour assurer la réactivité des clics FullCalendar.
 * - Utilisation de `decodeUtf8` pour garantir l'affichage correct des accents de la base de données.
 * - Modale unifiée Premium : Permet l'édition de la séance ET la visualisation en lecture seule des réservations.
 */
@Component({
  selector: 'app-responsable-planning',
  standalone: true, 
  imports: [CommonModule, ReactiveFormsModule, FullCalendarModule],
  templateUrl: './responsable-planning.html',
  styleUrls: ['./responsable-planning.scss']
})
export class ResponsablePlanning implements OnInit {
  
  // ==========================================
  // CONFIGURATION DU CALENDRIER
  // ==========================================

  /** * Configuration de FullCalendar. 
   * `selectable: true` active la création par glisser-déposer.
   */
  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'timeGridWeek',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    locale: 'fr',
    slotMinTime: '06:00:00',
    slotMaxTime: '23:00:00',
    allDaySlot: false,
    selectable: true, 
    selectMirror: true, 
    select: this.handleDateSelect.bind(this), 
    events: [],
    eventClick: this.handleEventClick.bind(this),
  };

  // ==========================================
  // DONNÉES MÉTIER
  // ==========================================

  /** Liste brute des séances affichées sur le calendrier. */
  seances: any[] = [];
  /** Liste des coachs affiliés au responsable. */
  coachsDisponibles: any[] = [];
  /** Liste des salles gérées par le responsable. */
  salles: any[] = [];
  
  // ==========================================
  // ÉTATS DE L'INTERFACE & MODALES
  // ==========================================

  /** Indique si la modale principale (Création ou Édition) est ouverte. */
  isModalOpen: boolean = false;
  /** Indique si nous sommes en train de créer (false) ou de modifier (true) une séance. */
  isEditMode: boolean = false;
  /** Stocke les données de la séance en cours de consultation/modification. */
  currentEvent: any = null;
  /** Formulaire réactif gérant les données de la séance. */
  eventForm: FormGroup;

  /**
   * Constructeur avec injection des dépendances.
   * * @param eventService Service API pour les événements.
   * @param salleService Service API pour les salles.
   * @param userService Service API pour récupérer les utilisateurs (Coachs).
   * @param fb FormBuilder d'Angular.
   * @param cdr Service Angular pour forcer la mise à jour de l'interface (Crucial pour FullCalendar).
   */
  constructor(
    private eventService: EventService,
    private salleService: SalleService,
    private userService: UserService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef 
  ) {
    this.eventForm = this.fb.group({
      id: [null],
      type_event: ['seance_collective', Validators.required], 
      titre: ['', Validators.required],
      description: [''],
      start_time: ['', Validators.required],
      end_time: ['', Validators.required],
      max_participants: [20, [Validators.required, Validators.min(1)]],
      lieu: [''],
      coach_id: [null, Validators.required],
      salle_id: [null]
    });
  }

  /** Initialisation du composant. */
  ngOnInit(): void {
    this.loadDropdownData();
    this.loadPlanning();
  }

  /**
   * Corrige les erreurs d'encodage UTF-8 provenant de la base de données.
   * * @param str La chaîne à décoder.
   */
  private decodeUtf8(str: string): string {
    if (!str) return '';
    try { return decodeURIComponent(escape(str)); } catch { return str; }
  }

  /** Charge les Coachs et les Salles pour les menus déroulants. */
  loadDropdownData(): void {
    this.userService.getAllUsers().subscribe(users => {
      // Filtre uniquement les coachs (role_id === 2)
      this.coachsDisponibles = users.filter(u => u.role_id === 2).map(c => ({
        ...c,
        nom: this.decodeUtf8(c.nom),
        prenom: this.decodeUtf8(c.prenom)
      }));
    });

    this.salleService.getSalles().subscribe(salles => {
      this.salles = salles.map(s => ({
        ...s,
        nom: this.decodeUtf8(s.nom)
      }));
    });
  }

  /** * Récupère le planning complet depuis l'API et met à jour FullCalendar. 
   */
  loadPlanning(): void {
    this.eventService.getEvents().subscribe({
      next: (data) => {
        this.seances = data;
        this.mapEventsToCalendar(data);
        this.cdr.detectChanges(); // Force Angular à afficher les nouveaux événements immédiatement
      },
      error: (err) => console.error('Erreur chargement planning', err)
    });
  }

  /**
   * Convertit les données de l'API au format natif FullCalendar avec code couleur.
   * * @param seancesData Données brutes de l'API.
   */
  mapEventsToCalendar(seancesData: any[]): void {
    const calendarEvents = seancesData.map(seance => {
      let bgColor = '#3b82f6'; 
      let borderColor = '#2563eb';

      if (seance.type_event === 'indisponibilite') {
        bgColor = '#6b7280'; 
        borderColor = '#4b5563';
      } else if (seance.type_event === 'seance_individuelle') {
        bgColor = '#8b5cf6'; 
        borderColor = '#7c3aed';
      } 
      
      const inscritsCount = seance.bookings ? seance.bookings.length : (seance.inscrits_count || 0);
      if (seance.type_event !== 'indisponibilite' && inscritsCount >= seance.max_participants) {
        bgColor = '#ef4444'; 
        borderColor = '#dc2626';
      }

      return {
        id: seance.id.toString(),
        title: seance.type_event === 'indisponibilite' 
          ? this.decodeUtf8(seance.titre) 
          : `${this.decodeUtf8(seance.titre)} (${inscritsCount}/${seance.max_participants})`,
        start: seance.start_time, 
        end: seance.end_time,
        extendedProps: { ...seance },
        backgroundColor: bgColor,
        borderColor: borderColor,
      };
    });

    this.calendarOptions = { ...this.calendarOptions, events: calendarEvents };
  }

  /**
   * Formate une date ISO en format lisible par les inputs `<input type="datetime-local">`.
   * * @param date L'objet Date ou la chaîne ISO.
   */
  private formatForDateTimeLocal(date: Date | string): string {
    const d = new Date(date);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  // ==========================================
  // ACTIONS DU CALENDRIER
  // ==========================================

  /**
   * Callback FullCalendar : Déclenché lors du glisser-déposer sur le calendrier.
   * Ouvre la modale en mode "Création" avec les dates pré-remplies.
   */
  handleDateSelect(selectInfo: DateSelectArg): void {
    this.isEditMode = false;
    this.currentEvent = null;
    
    this.eventForm.reset({
      type_event: 'seance_collective',
      max_participants: 20,
      start_time: this.formatForDateTimeLocal(selectInfo.start),
      end_time: this.formatForDateTimeLocal(selectInfo.end)
    });

    this.isModalOpen = true;
    this.cdr.detectChanges(); // INDISPENSABLE pour ouvrir la modale depuis FullCalendar
  }

  /**
   * Callback FullCalendar : Déclenché au clic sur une séance existante.
   * Récupère les détails (inclus les bookings) et ouvre la modale en mode "Édition/Vue".
   */
  handleEventClick(clickInfo: EventClickArg): void {
    const seanceId = Number(clickInfo.event.id);
    
    this.eventService.getEventById(seanceId).subscribe({
      next: (data) => {
        this.isEditMode = true;
        
        // Nettoyage UTF-8 des participants pour l'affichage visuel
        if (data.bookings) {
          data.bookings = data.bookings.map((b: any) => ({
            ...b,
            client: b.client ? {
              ...b.client,
              prenom: this.decodeUtf8(b.client.prenom),
              nom: this.decodeUtf8(b.client.nom)
            } : b.client
          }));
        }

        this.currentEvent = data;
        
        // Pré-remplissage du formulaire
        this.eventForm.patchValue({
          id: data.id,
          titre: this.decodeUtf8(data.titre),
          description: this.decodeUtf8(data.description),
          type_event: data.type_event,
          start_time: this.formatForDateTimeLocal(data.start_time),
          end_time: this.formatForDateTimeLocal(data.end_time),
          max_participants: data.max_participants,
          lieu: this.decodeUtf8(data.lieu),
          coach_id: data.coach_id,
          salle_id: data.salle_id
        });

        this.isModalOpen = true;
        this.cdr.detectChanges(); // INDISPENSABLE
      },
      error: () => alert('Erreur lors de la récupération des détails.')
    });
  }

  // ==========================================
  // SAUVEGARDE ET SUPPRESSION
  // ==========================================

  /**
   * Sauvegarde les modifications ou crée une nouvelle séance.
   */
  saveEvent(): void {
    if (this.eventForm.invalid) return;

    const formValue = this.eventForm.value;
    const payload = {
      titre: formValue.titre,
      description: formValue.description,
      type_event: formValue.type_event,
      // Conversion des dates locales en ISO strict pour NestJS
      start_time: new Date(formValue.start_time).toISOString(),
      end_time: new Date(formValue.end_time).toISOString(),
      lieu: formValue.lieu,
      max_participants: Number(formValue.max_participants),
      coach_id: formValue.coach_id ? Number(formValue.coach_id) : undefined,
      salle_id: formValue.salle_id ? Number(formValue.salle_id) : undefined
    };

    const request = this.isEditMode 
      ? this.eventService.updateEvent(formValue.id, payload)
      : this.eventService.createEvent(payload);

    request.subscribe({
      next: () => {
        this.isModalOpen = false;
        this.loadPlanning();
      },
      error: (err) => alert('Erreur lors de la sauvegarde : ' + (err.error?.message || 'Erreur API'))
    });
  }

  /**
   * Supprime définitivement la séance en cours.
   */
  deleteEvent(): void {
    const id = this.eventForm.value.id;
    if (!id) return;

    if (confirm('⚠️ Voulez-vous vraiment supprimer cet événement ? Les réservations seront annulées.')) {
      this.eventService.deleteEvent(id).subscribe({
        next: () => {
          this.isModalOpen = false;
          this.loadPlanning();
        },
        error: () => alert('Erreur lors de la suppression.')
      });
    }
  }

  /**
   * Calcule le taux de remplissage pour la jauge visuelle.
   */
  getFillRate(): number {
    if (!this.currentEvent || !this.currentEvent.max_participants) return 0;
    const count = this.currentEvent.bookings?.length || 0;
    return (count / this.currentEvent.max_participants) * 100;
  }
  
}