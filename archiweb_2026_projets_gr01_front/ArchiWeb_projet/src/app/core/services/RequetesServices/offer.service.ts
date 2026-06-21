import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Offer } from '../../models/offer.model';

/**
 * Service gérant le catalogue des offres commerciales de PulseFit.
 * * @description
 * Ce service centralise toutes les opérations CRUD liées aux offres (abonnements, packs de séances, etc.).
 * Il distingue les routes publiques (utilisées par les clients pour consulter le catalogue)
 * des routes d'administration (permettant la gestion complète par le Master Admin).
 */
@Injectable({ providedIn: 'root' })
export class OfferService {
  
  /** * URL de base pour les points de terminaison de l'API des offres.
   * @private
   */
  private apiUrl = '/api/offers'; 

  /**
   * Constructeur du service OfferService.
   * * @param {HttpClient} http Client HTTP d'Angular pour effectuer les appels vers le backend NestJS.
   */
  constructor(private http: HttpClient) {}

  /**
   * Récupère la liste des offres actives destinée aux clients.
   * * @description Requête : `GET /api/offers`.
   * @returns {Observable<Offer[]>} Un observable contenant un tableau d'offres publiques.
   */
  getAll(): Observable<Offer[]> {
    return this.http.get<Offer[]>(this.apiUrl);
  }

  /**
   * Récupère la liste intégrale des offres pour le panneau d'administration.
   * * @description Requête : `GET /api/offers/admin`.
   * Inclut généralement les offres inactives ou archivées.
   * @returns {Observable<Offer[]>} Un observable contenant toutes les offres du système.
   */
  getAllAdmin(): Observable<Offer[]> {
    return this.http.get<Offer[]>(`${this.apiUrl}/admin`);
  }

  /**
   * Crée une nouvelle offre dans le catalogue.
   * * @description Requête : `POST /api/offers`.
   * @param {Partial<Offer>} offer Objet contenant les données de l'offre à créer (nom, prix, type, etc.).
   * @returns {Observable<Offer>} Un observable contenant l'offre créée par le serveur.
   */
  create(offer: Partial<Offer>): Observable<Offer> {
    return this.http.post<Offer>(this.apiUrl, offer);
  }

  /**
   * Met à jour une offre existante (Route standard).
   * * @description Requête : `PATCH /api/offers/{id}`.
   * @param {number} id L'identifiant unique de l'offre.
   * @param {Partial<Offer>} offer Les champs partiels à mettre à jour.
   * @returns {Observable<Offer>} Un observable contenant l'offre mise à jour.
   */
  update(id: number, offer: Partial<Offer>): Observable<Offer> {
    return this.http.patch<Offer>(`${this.apiUrl}/${id}`, offer);
  }

  /**
   * Met à jour une offre via le panneau d'administration.
   * * @description Requête : `PATCH /api/offers/{id}/admin`.
   * Permet de modifier des paramètres sensibles (ex: changement de TVA ou activation forcée).
   * @param {number} id L'identifiant unique de l'offre.
   * @param {Partial<Offer>} offer Données de mise à jour.
   * @returns {Observable<Offer>} Un observable contenant l'offre mise à jour.
   */
  updateAdmin(id: number, offer: Partial<Offer>): Observable<Offer> {
    return this.http.patch<Offer>(`${this.apiUrl}/${id}/admin`, offer);
  }

  /**
   * Supprime définitivement une offre du catalogue.
   * * @description Requête : `DELETE /api/offers/{id}`.
   * **Note** : Cette action peut échouer si l'offre est déjà liée à des contrats existants (contrainte d'intégrité).
   * @param {number} id L'identifiant de l'offre à supprimer.
   * @returns {Observable<void>} Un observable confirmant la suppression.
   */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}