import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

/**
 * Stratégie d'extraction et de validation du JWT.
 * * Cette classe est utilisée par Passport pour :
 * 1. Extraire le token du Header "Authorization: Bearer <token>".
 * 2. Vérifier la signature avec la clé secrète.
 * 3. Vérifier l'expiration.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      // Méthode d'extraction : Bearer Token dans le header
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // Refuse le token s'il est expiré
      secretOrKey: 'SECRET_TEMPORAIRE_SUPER_SECRET', // Doit matcher celui du Module
    });
  }

  /**
   * Méthode appelée une fois le token validé cryptographiquement.
   * Ce que cette méthode retourne est injecté dans `req.user` dans les contrôleurs.
   * * @param payload - Le contenu décrypté du JSON Web Token.
   */
  async validate(payload: any) {
    return { userId: payload.sub, email: payload.email, role_id: payload.role_id };
  }
}