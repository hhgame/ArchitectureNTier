import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Interface définissant la structure d'un Message au sein de la plateforme.
 * * @description
 * Représente un échange unique entre deux utilisateurs, incluant les métadonnées de lecture 
 * et l'horodatage précis pour l'affichage chronologique.
 */
export interface MessagePayload {
  /** * Identifiant unique du message en base de données.
   * @type {number} 
   */
  id?: number;

  /** * Utilisateur ayant envoyé le message.
   * @type {all} 
   */
  sender: { id: number; nom?: string; prenom?: string };

  /** * Utilisateur destinataire du message.
   * @type {all} 
   */
  receiver: { id: number; nom?: string; prenom?: string };

  /** * Contenu textuel brut du message envoyé.
   * @type {string} 
   */
  content: string;

  /** * État de lecture du message (vrai si le destinataire a ouvert la conversation).
   * @type {boolean} 
   */
  isRead: boolean;

  /** * Date et heure précises de l'envoi.
   * @type {Date | string} 
   */
  sentAt: Date | string;
}

/**
 * Service gérant les requêtes de la Messagerie Interne.
 * * @description
 * Ce service centralise les interactions avec les points de terminaison `/api/messages`.
 * Il permet d'assurer la communication bidirectionnelle entre les différents acteurs du CRM (Admins, Coachs, Clients).
 * * **Fonctions principales** :
 * - Expédition de messages instantanés.
 * - Récupération de l'historique complet des conversations privées.
 */
@Injectable({
  providedIn: 'root'
})
export class MessageRequestsService {
  
  /** * URL de base pour les points de terminaison liés à la messagerie.
   * @private
   */
  private apiUrl = '/api/chat';

  /**
   * Constructeur du service MessageRequestsService.
   * * @param {HttpClient} http Client HTTP d'Angular pour effectuer les appels vers le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Envoie un message direct à un utilisateur spécifique.
   * * @description Requête : `POST /api/messages`.
   * Le backend se charge d'identifier l'expéditeur via son token de session.
   * * @param {number} receiverId L'identifiant unique du destinataire.
   * @param {string} content Le texte du message à envoyer.
   * @returns {Observable<MessagePayload>} Un observable contenant l'objet message tel qu'enregistré sur le serveur.
   */
  sendMessage(receiverId: number, content: string): Observable<MessagePayload> {
    return this.http.post<MessagePayload>(this.apiUrl, { receiverId, content });
  }

  /**
   * Récupère l'historique complet d'une conversation avec un utilisateur.
   * * @description Requête : `GET /api/messages/{userId}`.
   * Renvoie les échanges triés par ordre chronologique pour l'affichage du chat.
   * * @param {number} userId L'identifiant de l'utilisateur avec qui l'échange a eu lieu.
   * @returns {Observable<MessagePayload[]>} Un observable contenant un tableau de messages.
   */
  getConversation(userId: number): Observable<MessagePayload[]> {
    return this.http.get<MessagePayload[]>(`${this.apiUrl}/conversation/${userId}`);
  }
}
