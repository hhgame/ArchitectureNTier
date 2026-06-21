import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

/**
 * Contrôleur racine de l'application.
 * * @description
 * Ce contrôleur gère les requêtes de base au point d'entrée de l'API (index).
 * Il sert principalement de "Health Check" pour vérifier que le serveur est opérationnel.
 */
@Controller()
export class AppController {
  /**
   * Constructeur de AppController.
   * * @param {AppService} appService Service racine injecté pour fournir les messages de bienvenue.
   */
  constructor(private readonly appService: AppService) {}

  /**
   * Point de terminaison GET par défaut (/).
   * * @description
   * Retourne un message de bienvenue simple. C'est le premier point de contact
   * pour tester la connectivité réseau avec le backend.
   * * @returns {string} Le message "Hello World!" provenant du service.
   */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}