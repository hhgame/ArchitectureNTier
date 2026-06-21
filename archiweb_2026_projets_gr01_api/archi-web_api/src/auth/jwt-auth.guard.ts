import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Gardien de sécurité global (Guard).
 * * Il vérifie la présence et la validité du Token JWT dans le header `Authorization`.
 * Si le token est invalide ou absent, il renvoie automatiquement une erreur 401 Unauthorized.
 * * S'utilise avec le décorateur `@UseGuards(JwtAuthGuard)`.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}