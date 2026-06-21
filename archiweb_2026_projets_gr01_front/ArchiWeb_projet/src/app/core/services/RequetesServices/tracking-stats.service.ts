import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * Service dédié à l'analyse de données, aux performances sportives et aux KPIs financiers.
 * * @description
 * Ce service est le moteur analytique de la plateforme. Il remplit deux fonctions critiques :
 * 1. **Le Tracking Sportif** : Synchronisation avec des services tiers (Garmin, Strava) et agrégation
 * des données de performance pour les clients.
 * 2. **Le Pilotage Business** : Calcul des indicateurs de performance (CA, taux d'occupation, 
 * volumétrie clients) pour les coachs et les responsables de salle.
 */
@Injectable({ providedIn: 'root' })
export class TrackingStatsService {
  
  /**
   * Constructeur du service TrackingStatsService.
   * * @param {HttpClient} http Client HTTP d'Angular pour interroger les endpoints d'analyse du backend.
   */
  constructor(private http: HttpClient) {}

  // =======================================================
  // SECTION : TRACKING SPORTIF (PERFORMANCES)
  // =======================================================

  /**
   * Simule ou déclenche la synchronisation de données biométriques depuis des services tiers.
   * * @description Requête : `POST /api/tracking/sync`.
   * Permet d'importer les activités provenant de montres connectées ou d'applications de fitness.
   * * @param {any} payload Objet contenant les données brutes d'activité ou les tokens de synchronisation.
   * @returns {Observable<any>} Un observable confirmant l'intégration des données.
   */
  syncTrackingData(payload: any): Observable<any> {
    return this.http.post('/api/tracking/sync', payload);
  }

  /**
   * Récupère les statistiques sportives agrégées pour un client spécifique.
   * * @description Requête : `GET /api/tracking/stats/{clientId}`.
   * Calcule les moyennes, les records personnels et les tendances pour l'affichage sur le Dashboard Client.
   * * @param {number} clientId Identifiant unique de l'adhérent.
   * @returns {Observable<any>} Un flux contenant les KPIs sportifs (calories, nombre de séances, progression).
   */
  getClientTrackingStats(clientId: number): Observable<any> {
    return this.http.get<any>(`/api/tracking/stats/${clientId}`);
  }

  // =======================================================
  // SECTION : DASHBOARD & PILOTAGE (BUSINESS INTELLIGENCE)
  // =======================================================

  /**
   * Récupère les KPIs globaux liés au profil du Coach actuellement connecté.
   * * @description Requête : `GET /api/stats`.
   * Calcule en temps réel le chiffre d'affaires généré, le nombre de clients actifs 
   * et le taux de remplissage des créneaux de l'agenda.
   * @returns {Observable<any>} Un observable contenant le résumé financier et logistique du coach.
   */
  getCoachDashboardStats(): Observable<any> {
    return this.http.get<any>('/api/stats');
  }

  /**
   * Récupère les statistiques de performance d'un coach spécifique.
   * * @description Requête : `GET /api/stats/coach/{coachId}`.
   * **Note de sécurité** : Cette route est protégée et n'est accessible qu'aux administrateurs
   * et aux responsables de salle pour le pilotage de leur effectif.
   * * @param {number} coachId L'identifiant unique de l'utilisateur ayant le rôle 'Coach'.
   * @returns {Observable<any>} Un observable contenant les KPIs de performance du collaborateur ciblé.
   */
  getStatsForSpecificCoach(coachId: number): Observable<any> {
    return this.http.get<any>(`/api/stats/coach/${coachId}`);
  }
}