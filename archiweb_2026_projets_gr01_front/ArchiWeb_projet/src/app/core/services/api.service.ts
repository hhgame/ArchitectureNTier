import { Injectable } from '@angular/core';

/**
 * Service API générique et socle de l'architecture de communication.
 * * @description
 * Ce service agit actuellement comme un **placeholder architectural**. 
 * Son rôle futur est de devenir la classe de base ou le point central pour :
 * - Centraliser les configurations HTTP communes (Headers, Base URLs).
 * - Implémenter des méthodes de requêtes génériques.
 * - Gérer de manière uniforme les erreurs globales avant leur remontée vers les services métier.
 * * En structurant ainsi l'application, on garantit une maintenance facilitée et une 
 * cohérence totale dans la gestion des flux de données entre Angular et NestJS.
 */
@Injectable({
  providedIn: 'root',
})
export class Api {
  
  /**
   * Constructeur du service Api.
   * Pour le moment, ce service ne possède pas de dépendances injectées, 
   * mais il est destiné à recevoir le `HttpClient` lors de son expansion.
   */
  constructor() {}

}