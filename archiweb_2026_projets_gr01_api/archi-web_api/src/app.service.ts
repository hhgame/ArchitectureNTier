import { Injectable } from '@nestjs/common';

/**
 * Service racine de l'application.
 * * @description
 * Ce service agit comme l'indicateur de vitalité du backend. 
 * Il est utilisé par les outils de monitoring ou les développeurs pour confirmer 
 * que l'instance NestJS est chargée et capable de répondre aux requêtes.
 */
@Injectable()
export class AppService {
  /**
   * Retourne l'état de disponibilité du serveur.
   * * @description
   * Initialement prévu pour retourner "Hello World", il a été modifié pour 
   * renvoyer "ONLINE", ce qui est plus explicite pour un Health Check.
   * * @returns {string} La chaîne de caractères 'ONLINE'.
   */
  getHello(): string {
    return 'ONLINE';
  }
}