import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Interface représentant la structure complète d'un Client telle que renvoyée par le backend NestJS.
 * * @description
 * Cette interface combine les données du profil sportif (objectifs, niveau) 
 * et les relations avec d'autres entités (User, Salle, Coach).
 */
export interface Client {
  /** * Identifiant unique du client (correspond à la clé primaire `user_id`).
   * @type {number}
   */
  user_id: number;

  /** * Objectifs sportifs définis par le client ou son coach (ex: Perte de poids).
   * @type {string}
   */
  objectifs: string;

  /** * Antécédents médicaux ou particularités physiques.
   * **Note** : Donnée sensible soumise à une confidentialité accrue.
   * @type {string}
   */
  pathologies: string;

  /** * Niveau sportif autodéclaré ou évalué (ex: 'debutant', 'avance').
   * @type {string}
   */
  niveau_sportif: string;

  /** * Adresse postale de résidence du client.
   * @type {string}
   */
  adresse: string;

  /** * Numéro de téléphone de contact.
   * @type {string}
   */
  telephone: string;

  /** * Informations globales du compte de connexion rattaché.
   * @type {Object}
   * @property {number} id - ID de l'utilisateur.
   * @property {string} nom - Nom de famille.
   * @property {string} prenom - Prénom.
   * @property {string} email - Adresse mail de connexion.
   */
  user: {
    id: number;
    nom: string;
    prenom: string;
    email: string;
  };

  /** * (Optionnel) Informations sur la salle à laquelle le client est rattaché.
   * @type {Object}
   */
  salle?: {
    id: number;
    nom: string;
    ville: string;
  };

  /** * (Optionnel) Informations sur le coach personnel assigné au client.
   * @type {Object}
   */
  coach?: {
    id: number;
    nom: string;
    prenom: string;
  };
}

/**
 * Service gérant les appels HTTP liés à l'entité Client (Module CRM).
 * * @description
 * Ce service centralise la communication avec les points de terminaison `/api/clients`.
 * Il permet de piloter l'ensemble du cycle de vie d'un client :
 * - Récupération des listes (Coach/Admin/Responsable).
 * - Création de fiches avec génération de compte.
 * - Mise à jour des profils sportifs et des consentements RGPD.
 */
@Injectable({
  providedIn: 'root'
})
export class ClientService {
  
  /** * URL de base pour les points de terminaison de l'API Clients.
   * @private
   * @todo Remplacer par une variable d'environnement pour la production.
   */
  private apiUrl = '/api/clients'; 

  /**
   * Constructeur du service ClientService.
   * * @param {HttpClient} http Service Angular permettant d'effectuer les requêtes HTTP REST.
   */
  constructor(private http: HttpClient) {}

  /**
   * Récupère la liste complète de tous les clients du système.
   * * @description Requête : `GET /api/clients`. Généralement réservée aux rôles Admin et Coach.
   * @returns {Observable<Client[]>} Un Observable contenant un tableau d'objets `Client`.
   */
  getClients(): Observable<Client[]> {
    return this.http.get<Client[]>(this.apiUrl);
  }

  /**
   * Récupère les informations détaillées d'un client spécifique via son identifiant unique.
   * * @description Requête : `GET /api/clients/:id`.
   * @param {number} id L'identifiant unique du client (correspond au `user_id`).
   * @returns {Observable<Client>} Un Observable contenant l'objet `Client` détaillé.
   */
  getClientById(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.apiUrl}/${id}`);
  }

  /**
   * Crée un nouveau profil client et génère automatiquement le compte utilisateur associé.
   * * @description Requête : `POST /api/clients`.
   * Le backend se charge de créer l'entrée dans `users` et `client_profiles` simultanément.
   * * @param {any} clientData Objet contenant les données du formulaire (nom, email, objectifs, etc.).
   * @returns {Observable<any>} La réponse de l'API (contient souvent le mot de passe provisoire généré).
   */
  createClient(clientData: any): Observable<any> {
    return this.http.post(this.apiUrl, clientData);
  }

  /**
   * Met à jour partiellement les informations du profil d'un client.
   * * @description Requête : `PATCH /api/clients/:id`.
   * Permet de modifier uniquement certains champs (ex: téléphone, objectifs) sans renvoyer tout l'objet.
   * * @param {number} id Identifiant unique du client à modifier.
   * @param {any} data Objet contenant les champs à mettre à jour.
   * @returns {Observable<Client>} Un Observable contenant le profil client mis à jour.
   */
  updateClient(id: number, data: any): Observable<Client> {
    return this.http.patch<Client>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Met à jour le statut du consentement RGPD d'un client.
   * * @description Requête : `PATCH /api/clients/:id/rgpd`. 
   * Cette méthode est cruciale pour la mise en conformité légale de la plateforme PulseFit.
   * * @param {number} id Identifiant unique du client.
   * @param {any} rgpdData Objet contenant le nouveau statut du consentement (ex: `{ consent: true }`).
   * @returns {Observable<any>} La confirmation de mise à jour du consentement.
   */
  updateRgpdConsent(id: number, rgpdData: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/rgpd`, rgpdData);
  }

  /**
   * Récupère la liste des clients appartenant exclusivement aux salles gérées par le Responsable connecté.
   * * @description Requête : `GET /api/clients/mes-clients`.
   * Cette route utilise le token de session pour identifier le responsable et filtrer les résultats en base.
   * @returns {Observable<Client[]>} Un Observable contenant la liste filtrée des clients de la structure.
   */
  getMyClients(): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.apiUrl}/mes-clients`);
  }
}