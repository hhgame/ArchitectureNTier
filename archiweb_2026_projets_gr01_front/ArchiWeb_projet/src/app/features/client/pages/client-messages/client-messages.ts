import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';
import {
  MessagePayload,
  MessageRequestsService,
} from '../../../../core/services/RequetesServices/message-requests.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/** * Type local représentant un contact dans la liste de messagerie. */
type MessageContact = {
  /** Identifiant unique du contact (Coach) */
  id: number;
  /** Nom complet affiché dans la liste */
  label: string;
};

/**
 * Composant de Messagerie Client.
 * * @description
 * Ce composant permet à un client de communiquer directement avec son coach attitré.
 * Il gère l'affichage des conversations passées et l'envoi de nouveaux messages.
 * * ### Fonctionnalités clés :
 * 1. **Récupération automatique du Coach** : Identifie le coach lié au client dès l'initialisation.
 * 2. **Historique des conversations** : Charge les messages échangés via le `MessageRequestsService`.
 * 3. **Envoi en temps réel** : Permet l'envoi de messages avec mise à jour instantanée de l'interface.
 * 4. **Distinction visuelle** : Identifie les messages envoyés par l'utilisateur connecté via `isMine()`.
 */
@Component({
  selector: 'app-client-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './client-messages.html',
  styleUrl: './client-messages.scss',
})
export class ClientMessagesComponent {
  /** Indicateur de chargement des messages ou du profil */
  loading = true;
  /** ID de l'utilisateur courant extrait du JWT */
  currentUserId: number | null = null;
  /** Liste des contacts disponibles (principalement le coach associé) */
  contacts: MessageContact[] = [];
  /** Contact actuellement sélectionné pour la discussion */
  selectedContact: MessageContact | null = null;
  /** Contenu textuel du message en cours de saisie */
  messageContent = '';
  /** Liste des messages constituant la conversation active */
  conversation: MessagePayload[] = [];
  /** Message d'information ou de statut pour l'utilisateur */
  notice = '';

  constructor(
    private messagesService: MessageRequestsService,
    private clientService: ClientService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  /**
   * Initialisation du composant.
   * * @description
   * 1. Récupère l'ID utilisateur.
   * 2. Appelle le service client pour identifier le coach rattaché.
   * 3. Initialise la liste des contacts.
   */
  ngOnInit() {
    this.currentUserId = this.getCurrentUserId();

    if (!this.currentUserId) {
      this.loading = false;
      this.notice = 'Impossible de récuperer votre session.';
      return;
    }

    this.clientService
      .getClientById(this.currentUserId)
      .pipe(catchError(() => of(null)))
      .subscribe((client) => {
        const coach = client?.coach;

        if (!coach?.id) {
          this.loading = false;
          this.notice = "Aucun coach associé a votre compte pour le moment.";
          this.cdr.markForCheck();
          return;
        }

        this.contacts = [
          {
            id: coach.id,
            label: `${coach.prenom} ${coach.nom}`,
          },
        ];
        this.selectedContact = this.contacts[0];
        this.notice = '';
        this.loadConversation();
      });
  }

  /**
   * Charge l'historique des messages avec le contact sélectionné.
   * @description Appelle le service de messagerie et met à jour le tableau `conversation`.
   */
  loadConversation() {
    if (!this.selectedContact) {
      this.conversation = [];
      this.loading = false;
      this.cdr.markForCheck();
      return;
    }

    this.loading = true;
    this.messagesService
      .getConversation(this.selectedContact.id)
      .pipe(catchError(() => of([])))
      .subscribe((messages) => {
        this.conversation = Array.isArray(messages) ? messages : [];
        this.loading = false;
        this.cdr.markForCheck();
      });
  }

  /**
   * Change de destinataire et recharge la conversation associée.
   * @param {MessageContact} contact Le nouveau contact à sélectionner.
   */
  switchContact(contact: MessageContact) {
    this.selectedContact = contact;
    this.loadConversation();
  }

  /**
   * Envoie le message saisi au destinataire sélectionné.
   * * @description
   * - Vérifie que le contenu n'est pas vide.
   * - Ajoute le nouveau message à la liste locale en cas de succès API.
   * - Réinitialise le champ de saisie.
   */
  sendMessage() {
    const content = this.messageContent.trim();

    if (!content || !this.selectedContact) {
      return;
    }

    this.messagesService.sendMessage(this.selectedContact.id, content).subscribe({
      next: (message) => {
        this.conversation = [...this.conversation, message];
        this.messageContent = '';
        this.notice = 'Message envoyé';
        this.cdr.markForCheck();
      },
      error: () => {
        this.notice = "Impossible d'envoyer le message pour le moment.";
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Vérifie si le message a été envoyé par l'utilisateur actuel.
   * @param {MessagePayload | any} message Le message à tester.
   * @returns {boolean} True si l'expéditeur est l'utilisateur connecté.
   */
  isMine(message: MessagePayload | any) {
    return Number(message.sender?.id) === Number(this.currentUserId);
  }

  /**
   * Extrait l'identifiant de l'utilisateur à partir du Token JWT.
   * @private
   * @returns {number | null} L'ID utilisateur ou null si non trouvé.
   */
  private getCurrentUserId() {
    const token =
      localStorage.getItem('access_token') || localStorage.getItem('token');

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Number(payload.userId ?? payload.user_id ?? payload.sub ?? payload.id);
    } catch {
      return null;
    }
  }
}
