# Dossier `RequetesServices` (`src/app/core/services/RequetesServices/`)

Ce dossier regroupe l'ensemble des services Angular spécialisés dans la communication avec les points de terminaison (**endpoints**) spécifiques de l'API REST ArchiWeb.

## Rôle et Responsabilités

Les services présents ici servent de passerelle entre les composants de l'interface utilisateur et les données stockées en base de données. Leur rôle est :
1. **D'encapsuler les appels HTTP** : Utiliser le `HttpClient` pour effectuer les requêtes (GET, POST, PUT, DELETE).
2. **De centraliser la logique d'API** : Éviter de multiplier les URLs en dur dans les composants.
3. **De gérer les Observables** : Retourner des flux de données que les composants peuvent consommer (via le pipe `async` ou `.subscribe()`).


## Exemple Type : `BookingRequestsService`

Prenons l'exemple du service de réservation pour comprendre la structure utilisée dans ce dossier :

### Architecture du Service
* **URL de Base** : Chaque service définit sa racine d'API (ex: `/api/events`, `/api/users`).
* **Méthodes Métiers** : Chaque méthode correspond à une action précise du backend.
    * `bookSession(eventId)` : Envoie une requête **POST** pour inscrire un client.
    * `cancelBooking(eventId)` : Envoie une requête **DELETE** pour libérer une place.

### Logique Intelligente (Backend-Driven)
Le service Angular reste "léger". Il se contente d'appeler l'API, tandis que le backend gère la complexité métier. 
* *Exemple* : Si vous annulez une séance via `cancelBooking`, c'est le serveur qui gère automatiquement la promotion de la liste d'attente. Le service frontend ne fait que déclencher l'ordre.


## Organisation par Domaine

Pour maintenir une application scalable, nous créons un service par grand domaine métier :

| Service | Description | Endpoint Racine |
| :--- | :--- | :--- |
| `AuthRequestsService` | Connexion, déconnexion et rafraîchissement de session. | `/api/auth` |
| `UserRequestsService` | Gestion des profils, recherche et administration des comptes. | `/api/users` |
| `BookingRequestsService` | Inscriptions, annulations et listes d'attente. | `/api/events` |
| `TrackingRequestsService` | Récupération des données biométriques et performances. | `/api/tracking` |
| `BillingRequestsService` | Consultation des factures et historique d'achats. | `/api/billing` |


## Conventions de Développement

Lors de l'ajout d'une nouvelle requête :

1. **Utiliser le décorateur `@Injectable({ providedIn: 'root' })`** : Cela garantit que le service est un singleton disponible partout.
2. **Typage des Retours** : Toujours typer les retours d'API avec les interfaces définies dans `core/models/` (ex: `Observable<Event[]>`).
3. **Documentation JSDoc** : Chaque méthode doit être documentée avec `@param` et `@returns` pour être correctement interprétée par **Compodoc**.
4. **Intercepteurs** : Rappel : Vous n'avez pas besoin de gérer les tokens JWT ou l'URL de base ici. L' `authInterceptor` et l' `apiBaseUrlInterceptor` s'occupent d'ajouter les headers et le domaine automatiquement.


## Cycle de vie d'une donnée


1. Un **Composant** appelle une méthode du `RequetesService`.
2. Le **Service** émet une requête via `HttpClient`.
3. Les **Intercepteurs** (Core) ajoutent le Token et l'URL.
4. L'**API NestJS** traite la demande et répond.
5. Le **Service** reçoit la réponse et la transmet au composant via un **Observable**.

*Dernière mise à jour : Mars 2026 - ArchiWeb Services Team*