import { ChangeDetectorRef, Component, NgZone, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import { catchError, forkJoin, of } from 'rxjs';
import { Auth } from '../../../../core/services/auth.service';
import { Client, ClientService } from '../../../../core/services/RequetesServices/client.service';
import { EventService } from '../../../../core/services/RequetesServices/event.service';
import {
  CoachAgendaNotice,
  CoachBookingFollowUp,
  CoachEventFollowUp,
  CoachLocalStateService,
} from '../../services/coach-local-state.service';

/**
 * Type représentant les sections d'affichage de l'agenda
 */
type AgendaSection = 'calendar' | 'queue' | 'exports';

/**
 * Type représentant les différents types de planification possibles
 */
type PlanningType = 'seance_individuelle' | 'seance_collective' | 'indisponibilite' | 'conge';

/**
 * Composant de gestion de l'agenda pour le rôle Coach.
 * * @description
 * Ce composant permet aux coachs de gérer leur emploi du temps via une interface FullCalendar.
 * Il inclut la création de séances, la gestion des participants, les suivis de présence 
 * et l'exportation au format iCal.
 */
@Component({
  selector: 'app-coach-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule, FullCalendarModule],
  templateUrl: './coach-calendar.html',
  styleUrls: ['./coach-calendar.scss'],
})
export class CoachCalendar implements OnInit {
  /** Options d'heures pour les sélecteurs (00 à 23) */
  readonly hourOptions = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, '0'));
  
  /** Options de minutes par intervalles de 15 minutes */
  readonly minuteOptions = ['00', '15', '30', '45'];
  
  /** ID du coach actuellement connecté */
  coachId: number | null = null;
  
  /** Section actuellement active dans l'interface */
  activeSection: AgendaSection = 'calendar';
  
  /** Liste des clients rattachés au coach */
  clients: Client[] = [];
  
  /** Liste des événements récupérés pour l'agenda */
  events: any[] = [];
  
  /** Événement actuellement sélectionné pour modification */
  selectedEvent: any = null;
  
  /** Contrôle l'affichage de la modale d'édition/création */
  showModal = false;
  
  /** État de chargement lors de la récupération d'un événement spécifique */
  isLoadingEvent = false;
  
  /** État de verrouillage lors de la sauvegarde d'un événement */
  isSavingEvent = false;
  
  /** ID du client sélectionné dans le formulaire d'ajout de participant */
  selectedClientId = '';
  
  /** Liste temporaire des IDs clients pour les nouveaux événements */
  pendingParticipantIds: number[] = [];
  
  /** Message d'information ou d'erreur affiché dans la modale */
  agendaMessage = '';
  
  /** Liste des notifications (annulations, reports) stockées localement */
  notices: CoachAgendaNotice[] = [];
  
  /** Mapping des suivis de réservation par ID de booking */
  bookingFollowUps: Record<number, CoachBookingFollowUp> = {};

  /** Champs de gestion des dates et heures décomposées pour le formulaire */
  startDate = '';
  startHour = '09';
  startMinute = '00';
  endDate = '';
  endHour = '10';
  endMinute = '00';

  /** Objet de suivi global pour l'événement sélectionné */
  followUp: CoachEventFollowUp = {
    eventId: 0,
    attendanceNotes: '',
    feedback: '',
    attendanceStatus: 'planifie',
  };

  /** Données du formulaire liées à l'événement */
  eventForm: any = this.createEmptyEvent();

  /**
   * Configuration de FullCalendar
   */
  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    locale: 'fr',
    initialView: 'timeGridWeek',
    eventTimeFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    },
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay',
    },
    events: [],
    /** Action lors du clic sur un événement du calendrier */
    eventClick: (arg) => {
      const eventId = Number(arg.event.id);
      if (eventId) {
        this.openEditById(eventId);
      }
    },
    selectable: true,
    /** Action lors de la sélection d'une plage horaire sur le calendrier */
    select: (arg) => {
      this.eventForm = this.createEmptyEvent({
        start_time: this.formatDateTimeLocal(arg.start),
        end_time: this.formatDateTimeLocal(arg.end || arg.start),
      });
      this.selectedEvent = null;
      this.followUp = { eventId: 0, attendanceNotes: '', feedback: '', attendanceStatus: 'planifie' };
      this.selectedClientId = '';
      this.pendingParticipantIds = [];
      this.agendaMessage = '';
      this.syncDatePartsFromForm();
      this.showModal = true;
      this.cdr.detectChanges();
    },
  };

  constructor(
    private authService: Auth,
    private eventService: EventService,
    private clientService: ClientService,
    private localStateService: CoachLocalStateService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
  ) {}

  /**
   * Initialisation du composant : récupération du profil coach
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
   * Charge les événements et les clients de manière concurrente
   */
  loadData(): void {
    forkJoin({
      events: this.eventService.getEvents().pipe(catchError(() => of([]))),
      clients: this.clientService.getClients().pipe(catchError(() => of([]))),
    }).subscribe((data: any) => {
      this.clients = (data.clients || []).filter(
        (client: Client) => !this.coachId || client.coach?.id === this.coachId || !client.coach?.id,
      );
      this.events = (data.events || []).filter((event: any) => !this.coachId || event.coach_id === this.coachId || !event.coach_id);
      this.notices = this.localStateService.getAgendaNotices();
      this.refreshCalendar();
      this.cdr.detectChanges();
    });
  }

  /**
   * Change la section active de l'agenda
   */
  setSection(section: AgendaSection): void {
    this.activeSection = section;
    this.cdr.detectChanges();
  }

  /**
   * Initialise le formulaire pour la création d'un nouvel événement
   */
  openCreate(type: PlanningType = 'seance_individuelle'): void {
    this.selectedEvent = null;
    this.eventForm = this.createEmptyEvent({ planning_type: type });
    this.applyPlanningTypeRules();
    this.followUp = { eventId: 0, attendanceNotes: '', feedback: '', attendanceStatus: 'planifie' };
    this.selectedClientId = '';
    this.pendingParticipantIds = [];
    this.agendaMessage = '';
    this.syncDatePartsFromForm();
    this.showModal = true;
    this.cdr.detectChanges();
  }

  /**
   * Récupère un événement par son ID et ouvre la modale en mode édition
   */
  openEditById(eventId: number): void {
    this.ngZone.run(() => {
      this.selectedEvent = null;
      this.showModal = true;
      this.isLoadingEvent = true;
      this.agendaMessage = '';
      this.flushView();
    });

    this.eventService.getEventById(eventId).subscribe({
      next: (event) => {
        this.ngZone.run(() => {
          this.selectedEvent = event;
          this.eventForm = {
            id: event.id,
            titre: event.titre,
            description: event.description || '',
            planning_type: this.mapPlanningType(event),
            lieu: event.lieu || '',
            max_participants: event.max_participants,
            start_time: this.formatDateTimeLocal(event.start_time),
            end_time: this.formatDateTimeLocal(event.end_time),
            coach_id: this.coachId,
          };
          this.selectedClientId = '';
          this.pendingParticipantIds = [];
          this.followUp = this.localStateService.getEventFollowUp(event.id);
          this.bookingFollowUps = this.createBookingFollowUpMap(event);
          this.agendaMessage = '';
          this.syncDatePartsFromForm();
          this.isLoadingEvent = false;
          this.showModal = true;
          this.flushView();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.isLoadingEvent = false;
          this.showModal = false;
          this.flushView();
        });
      },
    });
  }

  /**
   * Gère le changement de type de planification dans le formulaire
   */
  onPlanningTypeChange(): void {
    this.applyPlanningTypeRules();
  }

  /**
   * Recalcule la date de début et ajuste automatiquement la date de fin (+1h)
   */
  onStartPartsChange(): void {
    if (!this.startDate) {
      return;
    }

    const roundedStart = this.buildDateFromParts(this.startDate, this.startHour, this.startMinute);
    const end = new Date(roundedStart.getTime() + 3600000);

    this.eventForm.start_time = this.formatDateTimeLocal(roundedStart);
    this.eventForm.end_time = this.formatDateTimeLocal(end);
    this.syncDatePartsFromForm();
    this.cdr.detectChanges();
  }

  /**
   * Recalcule la date de fin suite à une modification manuelle
   */
  onEndPartsChange(): void {
    if (!this.endDate) {
      return;
    }

    const end = this.buildDateFromParts(this.endDate, this.endHour, this.endMinute);
    this.eventForm.end_time = this.formatDateTimeLocal(end);
    this.syncDatePartsFromForm();
    this.cdr.detectChanges();
  }

  /**
   * Sauvegarde l'événement (création ou mise à jour) avec gestion des conflits et notifications
   */
  saveEvent(): void {
    if (this.isSavingEvent) {
      return;
    }

    const payload = this.buildEventPayload();
    const hasConflict = this.getConflictingEvents().length > 0 && payload.type_event !== 'indisponibilite';
    if (hasConflict) {
      this.agendaMessage = 'Ce creneau chevauche deja un autre element de ton agenda.';
      this.cdr.detectChanges();
      return;
    }

    this.isSavingEvent = true;
    this.cdr.detectChanges();

    const isReschedule =
      !!this.selectedEvent?.id &&
      (new Date(this.selectedEvent.start_time).toISOString() !== payload.start_time ||
        new Date(this.selectedEvent.end_time).toISOString() !== payload.end_time);

    const request = this.eventForm.id
      ? this.eventService.updateEvent(this.eventForm.id, payload)
      : this.eventService.createEvent(payload);

    request.subscribe({
      next: (savedEvent) => {
        if (this.selectedEvent?.id) {
          this.saveFollowUp();
          this.saveAllBookingFollowUps();
        }
        if (isReschedule && this.selectedEvent?.id) {
          this.pushNotice(
            this.selectedEvent.id,
            'report',
            'Seance reportee',
            `${payload.titre} a ete reporte au ${this.formatNoticeDate(payload.start_time)}.`,
            this.getRecipientNames(this.selectedEvent),
          );
        }

        if (!this.selectedEvent?.id && this.pendingParticipantIds.length && savedEvent?.id) {
          const participantIds = [...this.pendingParticipantIds];
          forkJoin(
            participantIds.map((clientId) =>
              this.eventService.addBookingAdmin(savedEvent.id, clientId).pipe(
                catchError(() => of({ error: true, clientId })),
              ),
            ),
          ).subscribe({
            next: () => {
              this.finalizeEventSave();
            },
            error: () => {
              this.isSavingEvent = false;
              this.finalizeEventSave();
            },
          });
          return;
        }

        this.finalizeEventSave();
      },
      error: () => {
        this.isSavingEvent = false;
        this.agendaMessage = "Impossible d'enregistrer ce creneau.";
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Supprime l'événement sélectionné et génère une notification locale d'annulation
   */
  cancelEvent(): void {
    if (!this.selectedEvent?.id) {
      return;
    }

    const confirmed = window.confirm('Annuler ce creneau et prevenir automatiquement les participants ?');
    if (!confirmed) {
      return;
    }

    this.pushNotice(
      this.selectedEvent.id,
      'annulation',
      'Seance annulee',
      `${this.selectedEvent.titre} du ${this.formatNoticeDate(this.selectedEvent.start_time)} a ete annulee.`,
      this.getRecipientNames(this.selectedEvent),
    );

    this.eventService.deleteEvent(this.selectedEvent.id).subscribe({
      next: () => {
        this.showModal = false;
        this.selectedEvent = null;
        this.loadData();
        this.cdr.detectChanges();
      },
      error: () => {
        this.agendaMessage = "Impossible d'annuler ce creneau.";
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Ajoute un participant à un événement existant
   */
  addParticipant(): void {
    if (!this.selectedEvent?.id || !this.selectedClientId) {
      return;
    }

    if (this.isCoachUnavailable(this.selectedEvent)) {
      this.agendaMessage = "Impossible d'ajouter un participant sur un creneau indisponible.";
      this.cdr.detectChanges();
      return;
    }

    if (this.selectedEvent.type_event === 'seance_individuelle' && this.getConfirmedBookings(this.selectedEvent).length >= 1) {
      this.agendaMessage = 'Ce creneau individuel est deja reserve.';
      this.cdr.detectChanges();
      return;
    }

    this.eventService.addBookingAdmin(this.selectedEvent.id, Number(this.selectedClientId)).subscribe({
      next: (booking) => {
        this.ngZone.run(() => {
          const clientId = Number(this.selectedClientId);
          const clientName = this.getClientName(clientId);
          const localBooking = this.createLocalBooking(booking, clientId);

          this.selectedEvent = {
            ...this.selectedEvent,
            bookings: [...(this.selectedEvent.bookings || []), localBooking],
          };
          this.bookingFollowUps = this.createBookingFollowUpMap(this.selectedEvent);
          this.replaceEventInCollections(this.selectedEvent);
          this.agendaMessage =
            localBooking?.statut === 'liste_attente'
              ? `${clientName} a ete ajoute(e) en liste d'attente.`
              : `${clientName} a ete ajoute(e) au creneau.`;
          this.selectedClientId = '';
          this.cdr.detectChanges();
          this.reloadSelectedEventInBackground(this.selectedEvent.id);
        });
      },
      error: () => {
        this.agendaMessage = "Impossible d'ajouter ce participant.";
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Ajoute un participant à la liste temporaire (avant création de l'événement)
   */
  addPendingParticipant(): void {
    if (!this.selectedClientId || !this.canManageParticipants()) {
      return;
    }

    const clientId = Number(this.selectedClientId);
    if (!clientId || this.pendingParticipantIds.includes(clientId)) {
      return;
    }

    if (this.eventForm.planning_type === 'seance_individuelle' && this.pendingParticipantIds.length >= 1) {
      this.agendaMessage = 'Une seance individuelle ne peut avoir qu un client pre-affecte.';
      this.cdr.detectChanges();
      return;
    }

    this.pendingParticipantIds = [...this.pendingParticipantIds, clientId];
    this.selectedClientId = '';

    const capacity = Number(this.eventForm.max_participants || 1);
    if (this.eventForm.planning_type === 'seance_collective' && this.pendingParticipantIds.length > capacity) {
      this.agendaMessage = 'Les clients au-dela de la capacite seront places en liste d attente.';
    } else {
      this.agendaMessage = '';
    }

    this.cdr.detectChanges();
  }

  /**
   * Retire un participant de la liste temporaire
   */
  removePendingParticipant(clientId: number): void {
    this.pendingParticipantIds = this.pendingParticipantIds.filter((id) => id !== clientId);
    this.agendaMessage = '';
    this.cdr.detectChanges();
  }

  /**
   * Supprime une réservation d'un événement existant
   */
  removeParticipant(booking: any): void {
    if (!this.selectedEvent?.id || !booking?.id) {
      return;
    }

    const confirmed = window.confirm('Retirer ce participant du creneau ?');
    if (!confirmed) {
      return;
    }

    this.eventService.removeBooking(this.selectedEvent.id, booking.id).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.selectedEvent = {
            ...this.selectedEvent,
            bookings: (this.selectedEvent.bookings || []).filter((entry: any) => entry.id !== booking.id),
          };
          this.bookingFollowUps = { ...this.bookingFollowUps };
          delete this.bookingFollowUps[booking.id];
          this.replaceEventInCollections(this.selectedEvent);
          this.agendaMessage = 'Participant retire du creneau.';
          this.cdr.detectChanges();
          this.reloadSelectedEventInBackground(this.selectedEvent.id);
        });
      },
      error: () => {
        this.agendaMessage = "Impossible de retirer ce participant.";
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Promeut un participant de la liste d'attente vers la liste confirmée
   */
  promoteWaitingParticipant(booking: any): void {
    if (!this.selectedEvent?.id || !booking?.id) {
      return;
    }

    this.eventService.promoteWaitingBooking(this.selectedEvent.id, booking.id).subscribe({
      next: (updatedBooking) => {
        this.ngZone.run(() => {
          const normalizedBooking = {
            ...booking,
            ...updatedBooking,
            statut: 'confirme',
          };
          this.selectedEvent = {
            ...this.selectedEvent,
            bookings: (this.selectedEvent.bookings || []).map((entry: any) =>
              entry.id === booking.id ? normalizedBooking : entry,
            ),
          };
          this.bookingFollowUps = this.createBookingFollowUpMap(this.selectedEvent);
          this.replaceEventInCollections(this.selectedEvent);
          this.agendaMessage = 'Le participant a ete transfere vers les confirms.';
          this.cdr.detectChanges();
          this.reloadSelectedEventInBackground(this.selectedEvent.id);
        });
      },
      error: () => {
        this.agendaMessage = "Impossible de transferer ce participant pour le moment.";
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Sauvegarde le suivi global de l'événement en local
   */
  saveFollowUp(): void {
    if (!this.selectedEvent?.id) {
      return;
    }

    this.localStateService.saveEventFollowUp({
      ...this.followUp,
      eventId: this.selectedEvent.id,
    });
    this.cdr.detectChanges();
  }

  /**
   * Sauvegarde le suivi d'une réservation spécifique (présence/feedback)
   */
  saveBookingFollowUp(booking: any): void {
    if (!booking?.id) {
      return;
    }

    const current = this.getBookingFollowUp(booking);
    this.localStateService.saveBookingFollowUp({
      bookingId: booking.id,
      eventId: this.selectedEvent.id,
      clientId: booking.client_id,
      attendanceStatus: current.attendanceStatus,
      coachNote: current.coachNote,
      feedback: current.feedback,
    });
    this.agendaMessage = 'Presence et feedback enregistres.';
    this.cdr.detectChanges();
  }

  /**
   * Sauvegarde tous les suivis de réservation de l'événement
   */
  saveAllBookingFollowUps(): void {
    if (!this.selectedEvent?.id) {
      return;
    }

    this.getConfirmedBookings(this.selectedEvent).forEach((booking) => {
      const current = this.getBookingFollowUp(booking);
      this.localStateService.saveBookingFollowUp({
        bookingId: booking.id,
        eventId: this.selectedEvent.id,
        clientId: booking.client_id,
        attendanceStatus: current.attendanceStatus,
        coachNote: current.coachNote,
        feedback: current.feedback,
      });
    });
  }

  /**
   * Récupère l'objet de suivi pour une réservation donnée
   */
  getBookingFollowUp(booking: any): CoachBookingFollowUp {
    return (
      this.bookingFollowUps[booking.id] ?? {
        bookingId: booking.id,
        eventId: booking.event_id,
        clientId: booking.client_id,
        attendanceStatus: booking.statut === 'liste_attente' ? 'liste_attente' : 'confirme',
        coachNote: '',
        feedback: '',
        updatedAt: '',
      }
    );
  }

  /**
   * Met à jour un champ spécifique dans l'objet de suivi de réservation
   */
  updateBookingFollowUpField(
    booking: any,
    field: 'attendanceStatus' | 'coachNote' | 'feedback',
    value: string,
  ): void {
    const current = this.getBookingFollowUp(booking);
    this.bookingFollowUps[booking.id] = {
      ...current,
      [field]: value,
    };
  }

  /**
   * Exporte les événements du calendrier au format iCal (.ics)
   */
  exportCalendar(target: 'ical' | 'google' | 'outlook'): void {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PulseFit//Coach Agenda//FR'];

    this.events.forEach((event) => {
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${event.id}@pulsefit`);
      lines.push(`DTSTAMP:${this.toIcsDate(new Date())}`);
      lines.push(`DTSTART:${this.toIcsDate(new Date(event.start_time))}`);
      lines.push(`DTEND:${this.toIcsDate(new Date(event.end_time))}`);
      lines.push(`SUMMARY:${event.titre}`);
      lines.push(`DESCRIPTION:${(event.description || '').replace(/\n/g, '\\n')}`);
      lines.push(`LOCATION:${event.lieu || ''}`);
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `coach-agenda-${target}.ics`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Filtre les réservations confirmées ou réalisées
   */
  getConfirmedBookings(event: any): any[] {
    return (event?.bookings || []).filter((booking: any) => booking.statut === 'confirme' || booking.statut === 'realise');
  }

  /**
   * Filtre les réservations en liste d'attente
   */
  getWaitingBookings(event: any): any[] {
    return (event?.bookings || []).filter((booking: any) => booking.statut === 'liste_attente');
  }

  /**
   * Récupère les 6 prochains événements à venir
   */
  getUpcomingEvents(): any[] {
    return [...this.events]
      .filter((event) => new Date(event.end_time).getTime() >= Date.now())
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
      .slice(0, 6);
  }

  /**
   * Fournit un résumé statistique pour la journée en cours
   */
  getTodaySummary(): { label: string; value: number }[] {
    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const dayEvents = this.events.filter((event) => new Date(event.start_time).toISOString().slice(0, 10) === todayKey);

    return [
      { label: "Creneaux aujourd'hui", value: dayEvents.length },
      { label: 'Collectifs', value: dayEvents.filter((event) => event.type_event === 'seance_collective').length },
      { label: 'Individuels', value: dayEvents.filter((event) => event.type_event === 'seance_individuelle').length },
      { label: "En attente", value: dayEvents.reduce((sum, event) => sum + this.getWaitingBookings(event).length, 0) },
    ];
  }

  /**
   * Identifie les événements qui chevauchent la plage horaire définie dans le formulaire
   */
  getConflictingEvents(): any[] {
    const start = new Date(this.eventForm.start_time).getTime();
    const end = new Date(this.eventForm.end_time).getTime();
    if (!start || !end || end <= start) {
      return [];
    }

    return this.events.filter((event) => {
      if (this.eventForm.id && event.id === this.eventForm.id) {
        return false;
      }

      const otherStart = new Date(event.start_time).getTime();
      const otherEnd = new Date(event.end_time).getTime();
      return start < otherEnd && end > otherStart;
    });
  }

  /**
   * Filtre les clients qui ne sont pas encore inscrits à l'événement
   */
  getSelectableClients(): Client[] {
    if (!this.selectedEvent) {
      return this.clients.filter((client) => !this.pendingParticipantIds.includes(client.user_id));
    }

    const bookedClientIds = new Set((this.selectedEvent.bookings || []).map((booking: any) => booking.client_id));
    return this.clients.filter((client) => !bookedClientIds.has(client.user_id));
  }

  /**
   * Transforme les IDs clients temporaires en objets Clients complets
   */
  getPendingParticipants(): Client[] {
    return this.pendingParticipantIds
      .map((clientId) => this.clients.find((client) => client.user_id === clientId))
      .filter((client): client is Client => !!client);
  }

  /**
   * Détermine le statut prévisionnel d'un participant temporaire (selon la capacité)
   */
  getPendingParticipantState(clientId: number): 'confirme' | 'liste_attente' {
    if (this.eventForm.planning_type !== 'seance_collective') {
      return 'confirme';
    }

    const capacity = Math.max(Number(this.eventForm.max_participants || 1), 1);
    const index = this.pendingParticipantIds.indexOf(clientId);
    return index >= 0 && index < capacity ? 'confirme' : 'liste_attente';
  }

  /**
   * Vérifie si le type d'événement autorise la gestion de participants
   */
  canManageParticipants(): boolean {
    return this.eventForm.planning_type === 'seance_individuelle' || this.eventForm.planning_type === 'seance_collective';
  }


  /**
   * Indique si la session est réservable
   */
  isReservableSession(event: any): boolean {
    return event?.type_event === 'seance_individuelle' || event?.type_event === 'seance_collective';
  }

  /**
   * Indique si l'événement correspond à un temps d'indisponibilité
   */
  isCoachUnavailable(event: any): boolean {
    return event?.type_event === 'indisponibilite';
  }

  /**
   * Vérifie s'il reste des places libres pour promouvoir un participant
   */
  canPromoteWaitingBooking(event: any): boolean {
    if (!event || event.type_event !== 'seance_collective') {
      return false;
    }

    return this.getConfirmedBookings(event).length < (event.max_participants || 1);
  }

  /**
   * Traduit le type technique d'un événement en libellé lisible
   */
  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      seance_individuelle: 'Individuelle',
      seance_collective: 'Collective',
      indisponibilite: 'Indisponibilite',
      conge: 'Conge',
    };

    return labels[type] || type;
  }

  /**
   * Charge les détails d'un événement en arrière-plan et rafraîchit la vue
   */
  private loadSelectedEventDetail(eventId: number): void {
    this.eventService.getEventById(eventId).subscribe({
      next: (event) => {
        this.selectedEvent = event;
        this.bookingFollowUps = this.createBookingFollowUpMap(event);
        this.replaceEventInCollections(event);
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Exécute un rechargement asynchrone pour éviter les blocages UI
   */
  private reloadSelectedEventInBackground(eventId: number): void {
    setTimeout(() => this.loadSelectedEventDetail(eventId), 0);
  }

  /**
   * Met à jour un événement spécifique dans la collection locale
   */
  private replaceEventInCollections(event: any): void {
    this.events = this.events.map((entry) => (entry.id === event.id ? { ...entry, ...event } : entry));
    this.refreshCalendar();
  }

  /**
   * Crée un objet de réservation local enrichi des données clients
   */
  private createLocalBooking(booking: any, clientId: number): any {
    const client = this.clients.find((entry) => entry.user_id === clientId);
    return {
      ...booking,
      client_id: booking?.client_id ?? clientId,
      client: booking?.client ?? client?.user ?? client,
    };
  }

  /**
   * Rafraîchit les données de l'instance FullCalendar
   */
  private refreshCalendar(): void {
    this.calendarOptions = {
      ...this.calendarOptions,
      events: this.events.map((event) => ({
        id: String(event.id),
        title: event.titre,
        start: event.start_time,
        end: event.end_time,
        color: this.getEventColor(event.type_event),
      })),
    };
    this.cdr.detectChanges();
  }

  /**
   * Génère un objet d'événement vide initialisé à l'heure actuelle arrondie
   */
  private createEmptyEvent(partial?: Partial<any>): any {
    const start = this.roundToQuarterHour(new Date());
    const end = new Date(start.getTime() + 3600000);

    return {
      titre: '',
      description: '',
      planning_type: 'seance_individuelle',
      lieu: '',
      max_participants: 1,
      start_time: this.formatDateTimeLocal(start),
      end_time: this.formatDateTimeLocal(end),
      coach_id: this.coachId,
      ...partial,
    };
  }

  /**
   * Détermine le PlanningType en fonction des attributs de l'événement
   */
  mapPlanningType(event: any): PlanningType {
    if (event.type_event === 'indisponibilite' && (event.titre || '').toLowerCase().includes('conge')) {
      return 'conge';
    }

    return event.type_event;
  }

  /**
   * Applique les contraintes métier sur les participants et titres selon le type choisi
   */
  private applyPlanningTypeRules(): void {
    if (this.eventForm.planning_type === 'seance_individuelle') {
      this.eventForm.max_participants = 1;
      if (this.pendingParticipantIds.length > 1) {
        this.pendingParticipantIds = this.pendingParticipantIds.slice(0, 1);
        this.agendaMessage = 'Le creneau individuel a garde un seul client pre-affecte.';
      }
    }

    if (this.eventForm.planning_type === 'indisponibilite' || this.eventForm.planning_type === 'conge') {
      this.eventForm.max_participants = 1;
      this.pendingParticipantIds = [];
      if (!this.eventForm.titre?.trim()) {
        this.eventForm.titre = this.eventForm.planning_type === 'conge' ? 'Conge' : 'Indisponibilite';
      }
    }
  }

  /**
   * Réinitialise les états de sauvegarde et recharge les données globales
   */
  private finalizeEventSave(): void {
    this.isSavingEvent = false;
    this.showModal = false;
    this.selectedClientId = '';
    this.pendingParticipantIds = [];
    this.agendaMessage = '';
    this.loadData();
    this.cdr.detectChanges();
  }

  /**
   * Construit le payload normalisé pour les appels API
   */
  private buildEventPayload(): any {
    const planningType = this.eventForm.planning_type as PlanningType;
    const normalizedType = planningType === 'conge' ? 'indisponibilite' : planningType;
    const normalizedTitle =
      planningType === 'conge'
        ? this.eventForm.titre?.trim() || 'Conge'
        : this.eventForm.titre?.trim() || this.getTypeLabel(planningType);

    return {
      titre: normalizedTitle,
      description: this.eventForm.description?.trim() || '',
      type_event: normalizedType,
      lieu: this.eventForm.lieu?.trim() || '',
      max_participants: normalizedType === 'seance_collective' ? Number(this.eventForm.max_participants || 1) : 1,
      coach_id: this.coachId,
      start_time: new Date(this.eventForm.start_time).toISOString(),
      end_time: new Date(this.eventForm.end_time).toISOString(),
    };
  }

  /**
   * Formate une date pour la compatibilité avec les inputs HTML datetime-local
   */
  private formatDateTimeLocal(value: string | Date): string {
    const date = new Date(value);
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 16);
  }

  /**
   * Extrait les composants de date/heure du formulaire vers les variables locales de pilotage
   */
  private syncDatePartsFromForm(): void {
    const start = new Date(this.eventForm.start_time);
    const end = new Date(this.eventForm.end_time);

    if (!Number.isNaN(start.getTime())) {
      this.startDate = this.formatDateOnly(start);
      this.startHour = String(start.getHours()).padStart(2, '0');
      this.startMinute = this.getClosestQuarter(start.getMinutes());
    }

    if (!Number.isNaN(end.getTime())) {
      this.endDate = this.formatDateOnly(end);
      this.endHour = String(end.getHours()).padStart(2, '0');
      this.endMinute = this.getClosestQuarter(end.getMinutes());
    }
  }

  /**
   * Arrondit une date au quart d'heure le plus proche
   */
  private roundToQuarterHour(value: Date): Date {
    const date = new Date(value);
    const minutes = date.getMinutes();
    const roundedMinutes = Math.round(minutes / 15) * 15;

    date.setSeconds(0, 0);
    if (roundedMinutes === 60) {
      date.setHours(date.getHours() + 1, 0, 0, 0);
      return date;
    }

    date.setMinutes(roundedMinutes, 0, 0);
    return date;
  }

  /**
   * Reconstitue un objet Date à partir des segments de texte (Date + Heure + Minute)
   */
  private buildDateFromParts(datePart: string, hourPart: string, minutePart: string): Date {
    const date = new Date(`${datePart}T${hourPart}:${minutePart}`);
    return this.roundToQuarterHour(date);
  }

  /**
   * Retourne la portion date (YYYY-MM-DD) d'une date
   */
  private formatDateOnly(value: Date): string {
    return this.formatDateTimeLocal(value).slice(0, 10);
  }

  /**
   * Trouve le quart d'heure textuel le plus proche
   */
  private getClosestQuarter(minutes: number): string {
    const rounded = this.roundToQuarterHour(new Date(2026, 0, 1, 0, minutes)).getMinutes();
    return String(rounded).padStart(2, '0');
  }

  /**
   * Formate une date pour la norme iCalendar
   */
  private toIcsDate(date: Date): string {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  }

  /**
   * Associe une couleur hexadécimale à un type d'événement pour l'affichage calendrier
   */
  private getEventColor(type: string): string {
    if (type === 'indisponibilite') {
      return '#ef4444';
    }

    if (type === 'seance_collective') {
      return '#0f766e';
    }

    return '#0f6cbd';
  }

  /**
   * Enregistre une notification dans le store local pour diffusion aux participants
   */
  private pushNotice(eventId: number, type: 'annulation' | 'report' | 'info', title: string, message: string, recipients: string[]): void {
    this.localStateService.saveAgendaNotice({
      eventId,
      type,
      title,
      message,
      recipients,
    });
    this.notices = this.localStateService.getAgendaNotices();
  }

  /**
   * Récupère les noms formatés des participants pour une notification
   */
  private getRecipientNames(event: any): string[] {
    return (event?.bookings || [])
      .map((booking: any) => {
        const prenom = booking.client?.prenom || booking.client?.user?.prenom || '';
        const nom = booking.client?.nom || booking.client?.user?.nom || '';
        return `${prenom} ${nom}`.trim();
      })
      .filter(Boolean);
  }

  /**
   * Récupère le nom formaté d'un client par son ID
   */
  private getClientName(clientId: number): string {
    const client = this.clients.find((entry) => entry.user_id === clientId);
    if (!client) {
      return 'Client';
    }

    return `${client.user?.prenom || ''} ${client.user?.nom || ''}`.trim();
  }

  /**
   * Formate une date pour les messages de notification
   */
  private formatNoticeDate(value: string): string {
    return new Date(value).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  /**
   * Initialise la map de suivi des réservations pour l'événement chargé
   */
  private createBookingFollowUpMap(event: any): Record<number, CoachBookingFollowUp> {
    return Object.fromEntries(
      (event?.bookings || []).map((booking: any) => {
        const saved =
          this.localStateService.getBookingFollowUp(booking.id) ?? {
            bookingId: booking.id,
            eventId: booking.event_id,
            clientId: booking.client_id,
            attendanceStatus: booking.statut === 'liste_attente' ? 'liste_attente' : 'confirme',
            coachNote: '',
            feedback: '',
            updatedAt: '',
          };
        return [booking.id, saved];
      }),
    );
  }

  /**
   * Mise à jour de la fenêtre
   */
  private flushView(): void {
    this.cdr.detectChanges();
    setTimeout(() => this.cdr.detectChanges(), 0);
  }
}

