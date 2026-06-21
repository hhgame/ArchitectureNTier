import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { UserRole } from '../users/entities/user.entity';

/**
 * Guard responsable de la vérification des Rôles (RBAC).
 * * Ce Guard intervient après le `JwtAuthGuard`.
 * * Son rôle est de vérifier si l'utilisateur connecté possède les droits nécessaires
 * pour accéder à la route demandée.
 * * * **Problématique gérée :**
 * Le Token JWT contient un `role_id` (numérique : 1, 2, 3) alors que le décorateur `@Roles`
 * attend des chaînes de caractères ('ADMIN', 'COACH').
 * Ce Guard effectue la traduction nécessaire.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  /**
   * Méthode principale qui autorise ou refuse l'accès.
   * * 1. Récupère les rôles requis définis par le décorateur `@Roles()`.
   * * 2. Récupère l'utilisateur injecté dans la requête par le `JwtAuthGuard`.
   * * 3. Convertit l'ID du rôle de l'utilisateur en Enum `UserRole`.
   * * 4. Compare les deux valeurs.
   * * @param context - Le contexte d'exécution (la requête HTTP).
   * @returns `true` si l'utilisateur a le droit, `false` sinon (Error 403).
   */
  canActivate(context: ExecutionContext): boolean {
    // 1. On récupère les rôles demandés sur la route ou le contrôleur
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si aucune restriction n'est posée, tout le monde passe
    if (!requiredRoles) {
      return true;
    }

    // 2. On récupère l'user depuis la requête (injecté par le JWT Guard juste avant)
    const { user } = context.switchToHttp().getRequest();
    
    // Sécurité : Si pas de user ou pas de role_id, on bloque
    if (!user || !user.role_id) {
        return false;
    }

    // 3. TRADUCTION : On convertit l'ID SQL (ex: 2) en Enum Code (ex: 'COACH')
    const userRoleEnum = this.transformIdToRole(user.role_id);

    // 4. Validation finale
    return requiredRoles.includes(userRoleEnum as UserRole);
  }

  /**
   * Fonction utilitaire pour mapper les IDs de la Base de Données vers l'Enum TypeScript.
   * * Cette étape est cruciale car le Token contient un chiffre, mais le code attend un texte.
   * * @param id - L'identifiant numérique du rôle (1, 2, 3...).
   * @returns L'enum `UserRole` correspondant ou `null`.
   */
  private transformIdToRole(id: number): UserRole | null {
      switch(id) {
          case 1: return UserRole.ADMIN;
          case 2: return UserRole.COACH;
          case 3: return UserRole.CLIENT;
          case 4: return UserRole.PROSPECT;
          case 5: return UserRole.RESPONSABLE;
          default: return null;
      }
  }
}