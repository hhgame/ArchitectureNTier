import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Intercepteur HTTP d'Authentification (Fonctionnel).
 * * @description
 * Ce middleware intercepte toutes les requêtes HTTP sortantes de l'application Angular 
 * pour y injecter le jeton de sécurité (JWT). Il assure la liaison sécurisée entre 
 * le frontend et le backend NestJS.
 * * ### Fonctionnement :
 * 1. **Extraction** : Récupère l' `access_token` stocké dans le `localStorage`.
 * 2. **Filtrage** : Vérifie si la requête nécessite une authentification (exclut Login/Register).
 * 3. **Injection** : Si un token existe, clone la requête (immuabilité) et ajoute le header `Authorization: Bearer ...`.
 * 4. **Continuité** : Passe la requête (modifiée ou non) au prochain maillon de la chaîne.
 * * @param req La requête HTTP sortante.
 * @param next Le gestionnaire suivant (Handler) dans la chaîne d'interception.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {

  /** Récupération du token depuis le stockage local du navigateur */
  const token = localStorage.getItem('access_token') || localStorage.getItem('token');


  /**
   * Logique d'exclusion :
   * On n'ajoute pas le header Authorization si :
   * - Aucun token n'est présent.
   * - La requête concerne l'authentification (Login ou Register), pour éviter des conflits.
   */
  if (!token || req.url.includes('/api/auth/login')) {
    return next(req);
  }

  /**
   * Clonage et Signature :
   * Les requêtes HTTP Angular étant immuables, nous créons une copie 
   * enrichie du header Authorization contenant le Bearer Token.
   */
  return next(
    req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    })
  );
};
