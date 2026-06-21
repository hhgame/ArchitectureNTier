import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

/**
 * Récupère la liste des URLs de base pour l'API en environnement local.
 * * @description
 * Détermine si l'on doit prioriser `127.0.0.1` ou `localhost` en fonction de l'hôte actuel.
 * Cela permet d'assurer une compatibilité maximale avec les configurations réseau locales.
 * @returns {string[]} Un tableau d'URLs (protocol + host + port).
 */
function getLocalApiBaseUrls() {
  const protocol = window.location.protocol;
  const hostname = window.location.hostname;

  if (hostname === '127.0.0.1') {
    return [`${protocol}//127.0.0.1:3000`, `${protocol}//localhost:3000`];
  }

  return [`${protocol}//localhost:3000`, `${protocol}//127.0.0.1:3000`];
}

/**
 * Vérifie si l'application s'exécute sur un environnement de développement local.
 * * @returns {boolean} True si l'hôte est localhost ou 127.0.0.1.
 */
function shouldUseDirectLocalApi() {
  const hostname = window.location.hostname;
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

/**
 * Identifie si l'erreur HTTP est une erreur réseau (status 0).
 * * @param error L'erreur capturée.
 * @returns {boolean} True s'il s'agit d'une erreur de connexion (serveur injoignable).
 */
function isNetworkError(error: unknown) {
  return error instanceof HttpErrorResponse && error.status === 0;
}

/**
 * Transmet la requête avec un système de repli (fallback) sur plusieurs URLs.
 * * @description
 * Tente d'envoyer la requête sur la première URL de la liste. En cas d'erreur réseau (status 0),
 * elle réessaie récursivement avec les URLs restantes.
 * * @param req La requête initiale.
 * @param next Le gestionnaire suivant dans la chaîne.
 * @param baseUrls Liste des URLs de base à tester.
 * @returns {Observable<HttpEvent<unknown>>} Le flux de l'événement HTTP.
 */
function forwardWithFallback(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
  baseUrls: string[],
): Observable<HttpEvent<unknown>> {
  const [currentBaseUrl, ...fallbackUrls] = baseUrls;

  return next(
    req.clone({
      url: `${currentBaseUrl}${req.url}`,
    }),
  ).pipe(
    catchError((error) => {
      if (fallbackUrls.length > 0 && isNetworkError(error)) {
        return forwardWithFallback(req, next, fallbackUrls);
      }

      return throwError(() => error);
    }),
  );
}

/**
 * Intercepteur HTTP pour la gestion automatique de l'URL de base de l'API.
 * * @description
 * Cet intercepteur agit uniquement sur les requêtes commençant par `/api`.
 * * **Cas d'usage local** : En développement (localhost), il redirige les appels 
 * directement vers le port 3000. Cela évite les erreurs 500 du proxy Angular 
 * lorsque la résolution DNS Docker (ex: `api:3000`) échoue hors conteneur.
 * * **Cas d'usage production** : Laisse passer la requête telle quelle (préfixée par le proxy).
 * * @param req La requête sortante.
 * @param next Le prochain intercepteur ou le backend.
 */
export const apiBaseUrlInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) {
    return next(req);
  }

  // En dev local, on appelle directement l'API sur le port 3000.
  // Cela evite les 500 du proxy Angular quand sa cible `api:3000`
  // n'est resolvable que dans Docker.
  if (shouldUseDirectLocalApi()) {
    return forwardWithFallback(req, next, getLocalApiBaseUrls());
  }

  return next(req);
};