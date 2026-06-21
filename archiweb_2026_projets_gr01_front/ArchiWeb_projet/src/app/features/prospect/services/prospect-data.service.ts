import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, map, Observable, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ProspectFreeProgram {
  id: number;
  title: string;
  duration: string;
  description: string;
}

export interface ProspectReview {
  id: number;
  author: string;
  rating: number;
  comment: string;
}

export interface ProspectCoach {
  id: number;
  name: string;
  specialty: string;
  location: string;
  rating: number;
  price: number;
  photoUrl: string;
  bio: string;
  freePrograms: ProspectFreeProgram[];
  reviews: ProspectReview[];
}

export interface ProspectGym {
  id: number;
  name: string;
  address: string;
  city?: string;
  equipments: string[];
  price: number;
  photoUrl: string;
}

export interface ProspectOffer {
  id: number;
  name: string;
  description: string;
  price: number;
  coach?: {
    id: number;
    name?: string;
  };
}

export interface ProspectRecentSearch {
  lastArea: string;
  favoriteSpecialties: string[];
  budgetRange: string;
}

export interface ProspectCoachReference {
  id: number;
  name: string;
  specialty: string;
  location: string;
  photoUrl: string;
  viewedAt?: string;
}

export interface ProspectCheckoutItem {
  itemId?: number;
  itemName?: string;
  id?: number;
  name?: string;
  price: number;
}

interface CoachSearchApiItem {
  id: number;
  nom?: string;
  prenom?: string;
  ville?: string;
  code_postal?: string;
  specialty?: string;
  rating?: number;
  price?: number;
  photoUrl?: string;
}

interface SalleApiItem {
  id: number;
  nom?: string;
  adresse?: string;
  ville?: string;
  code_postal?: string;
}

interface OfferApiItem {
  id: number;
  nom?: string;
  title?: string;
  name?: string;
  description?: string;
  details?: string;
  prix?: number;
  price?: number;
  coach?: {
    id?: number;
    nom?: string;
    prenom?: string;
    name?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ProspectDataService {
  private readonly usersApiUrl = `${environment.apiUrl}/api/users`;
  private readonly sallesApiUrl = `${environment.apiUrl}/api/salles`;
  private readonly offersApiUrl = `${environment.apiUrl}/api/offers`;
  private readonly authApiUrl = `${environment.apiUrl}/api/auth`;
  private readonly contractsApiUrl = `${environment.apiUrl}/api/contracts`;
  private readonly recentSearchStorageKey = 'prospect_recent_search';
  private readonly favoriteCoachesStorageKey = 'prospect_favorite_coaches';
  private readonly recentCoachesStorageKey = 'prospect_recent_coaches';
  private cachedOffers: ProspectOffer[] | null = null;
  private checkoutItem: ProspectCheckoutItem | null = null;
  private readonly coachesCache$ = new BehaviorSubject<ProspectCoach[] | null>(null);
  private readonly gymsCache$ = new BehaviorSubject<ProspectGym[] | null>(null);

  constructor(private readonly http: HttpClient) {}

  getCoaches(ville?: string): Observable<ProspectCoach[]> {
    if (!ville || ville.trim().length === 0) {
      const cachedCoaches = this.coachesCache$.value;
      if (cachedCoaches) {
        return of(cachedCoaches);
      }
    }

    let params = new HttpParams();
    const endpoint = `${this.usersApiUrl}/search-coaches`;

    if (ville && ville.trim().length > 0) {
      params = params.set('ville', ville.trim());
    }

    // TEMP debug trace to validate API routing during backend sync.
    console.debug('[ProspectDataService] GET', endpoint, {
      ville: params.get('ville')
    });

    return this.http
      .get<CoachSearchApiItem[]>(endpoint, { params })
      .pipe(
        map((users) => users.map((item) => this.mapApiCoachToProspectCoach(item))),
        tap((coaches) => {
          if (!ville || ville.trim().length === 0) {
            this.coachesCache$.next(coaches);
          }
        })
      );
  }

  getGyms(): Observable<ProspectGym[]> {
    const cachedGyms = this.gymsCache$.value;
    if (cachedGyms) {
      return of(cachedGyms);
    }

    return this.http
      .get<SalleApiItem[]>(this.sallesApiUrl)
      .pipe(
        map((salles) => salles.map((salle) => this.mapApiSalleToProspectGym(salle))),
        tap((gyms) => this.gymsCache$.next(gyms))
      );
  }

  getOffers(): Observable<ProspectOffer[]> {
    if (this.cachedOffers !== null) {
      return of(this.cachedOffers);
    }

    return this.http.get<OfferApiItem[]>(this.offersApiUrl).pipe(
      map((offers) => offers.map((offer) => this.mapApiOfferToProspectOffer(offer))),
      tap((offers) => {
        this.cachedOffers = offers;
      })
    );
  }

  hasCachedOffers(): boolean {
    return this.cachedOffers !== null;
  }

  getCoachByName(name: string): Observable<ProspectCoach | undefined> {
    const normalizedName = name.trim().toLowerCase();
    return this.getCoaches().pipe(
      map((coaches) => coaches.find((item) => item.name.toLowerCase() === normalizedName))
    );
  }

  getUserProfile(): Observable<any> {
    return this.http.get<any>(`${this.authApiUrl}/profile`);
  }

  setCheckoutItem(
    itemOrId: number | ProspectCheckoutItem,
    itemName?: string,
    price?: number
  ): void {
    if (typeof itemOrId === 'number') {
      this.checkoutItem = {
        itemId: itemOrId,
        id: itemOrId,
        itemName: itemName ?? 'Offre PulseFit',
        name: itemName ?? 'Offre PulseFit',
        price: price ?? 0
      };
      return;
    }

    this.checkoutItem = {
      ...itemOrId,
      id: itemOrId.id ?? itemOrId.itemId,
      itemId: itemOrId.itemId ?? itemOrId.id,
      name: itemOrId.name ?? itemOrId.itemName,
      itemName: itemOrId.itemName ?? itemOrId.name,
    };
  }

  getCheckoutItem(): ProspectCheckoutItem | null {
    return this.checkoutItem;
  }

  createContract(clientId: number, itemId: number): Observable<any> {
    return this.http.post(this.contractsApiUrl, {
      client_id: clientId,
      item_id: itemId
    });
  }

  saveRecentSearch(search: ProspectRecentSearch): void {
    this.setInStorage<ProspectRecentSearch>(this.recentSearchStorageKey, search);
  }

  getRecentSearch(): ProspectRecentSearch | null {
    return this.getFromStorage<ProspectRecentSearch | null>(this.recentSearchStorageKey, null);
  }

  toggleFavoriteCoach(coach: ProspectCoach): boolean {
    const favorites = this.getFavoriteCoaches();
    const alreadyFavorite = favorites.some((item) => item.id === coach.id);

    if (alreadyFavorite) {
      const nextFavorites = favorites.filter((item) => item.id !== coach.id);
      this.setInStorage<ProspectCoachReference[]>(this.favoriteCoachesStorageKey, nextFavorites);
      return false;
    }

    const nextFavorites = [this.toCoachReference(coach), ...favorites].slice(0, 12);
    this.setInStorage<ProspectCoachReference[]>(this.favoriteCoachesStorageKey, nextFavorites);
    return true;
  }

  isFavoriteCoach(coachId: number): boolean {
    return this.getFavoriteCoaches().some((item) => item.id === coachId);
  }

  getFavoriteCoaches(): ProspectCoachReference[] {
    return this.getFromStorage<ProspectCoachReference[]>(this.favoriteCoachesStorageKey, []);
  }

  addRecentCoachVisit(coach: ProspectCoach): void {
    const recents = this.getRecentCoaches();
    const nextRecents: ProspectCoachReference[] = [
      {
        ...this.toCoachReference(coach),
        viewedAt: new Date().toISOString()
      },
      ...recents.filter((item) => item.id !== coach.id)
    ].slice(0, 12);

    this.setInStorage<ProspectCoachReference[]>(this.recentCoachesStorageKey, nextRecents);
  }

  getRecentCoaches(): ProspectCoachReference[] {
    return this.getFromStorage<ProspectCoachReference[]>(this.recentCoachesStorageKey, []);
  }

  clearLocalHistory(): void {
    this.removeFromStorage(this.recentSearchStorageKey);
    this.removeFromStorage(this.favoriteCoachesStorageKey);
    this.removeFromStorage(this.recentCoachesStorageKey);
  }

  private fixEncoding(text: string): string {
    try {
      return decodeURIComponent(escape(text));
    } catch {
      return text;
    }
  }

  private toCoachReference(coach: ProspectCoach): ProspectCoachReference {
    return {
      id: coach.id,
      name: coach.name,
      specialty: coach.specialty,
      location: coach.location,
      photoUrl: coach.photoUrl
    };
  }

  private getFromStorage<T>(key: string, fallbackValue: T): T {
    try {
      const rawValue = localStorage.getItem(key);
      if (!rawValue) {
        return fallbackValue;
      }

      return JSON.parse(rawValue) as T;
    } catch {
      return fallbackValue;
    }
  }

  private setInStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // No-op: storage can fail in private mode or quota exhaustion.
    }
  }

  private removeFromStorage(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // No-op: storage can fail in private mode or quota exhaustion.
    }
  }

  private mapApiCoachToProspectCoach(item: CoachSearchApiItem): ProspectCoach {
    const firstName = this.fixEncoding((item.prenom ?? '').trim());
    const lastName = this.fixEncoding((item.nom ?? '').trim());
    const city = this.fixEncoding((item.ville ?? '').trim());
    const fullName = `${firstName} ${lastName}`.trim() || 'Coach PulseFit';
    const fallbackCoachPhotos: string[] = [
      'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1611672585731-fa10603fb9e0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?auto=format&fit=crop&w=900&q=80'
    ];
    const fallbackPhoto = fallbackCoachPhotos[Math.abs(item.id) % fallbackCoachPhotos.length];

    return {
      id: item.id,
      name: fullName,
      specialty: item.specialty?.trim() || 'Coaching sportif',
      location: city || 'France',
      rating: item.rating ?? 4.7,
      price: item.price ?? 45,
      photoUrl: item.photoUrl || fallbackPhoto,
      bio:
        'Coach certifie PulseFit. Accompagnement personnalise pour progresser durablement selon vos objectifs.',
      freePrograms: [],
      reviews: []
    };
  }

  private mapApiSalleToProspectGym(item: SalleApiItem): ProspectGym {
    const city = this.fixEncoding((item.ville ?? '').trim());
    const address = this.fixEncoding((item.adresse ?? '').trim());
    const codePostal = this.fixEncoding((item.code_postal ?? '').trim());

    const fullAddress = [address, codePostal, city].filter((part) => part.length > 0).join(', ') || 'Adresse a confirmer';
    const index = Math.abs(item.id) % 4;

    const fallbackEquipments: string[][] = [
      ['CrossFit', 'Halterophilie', 'Cardio'],
      ['Musculation guidee', 'Poids libres', 'Cardio'],
      ['Yoga', 'Pilates', 'Mobilite'],
      ['Functional training', 'Boxe', 'Cardio']
    ];

    const fallbackPhotos: string[] = [
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=80'
    ];

    return {
      id: item.id,
      name: this.fixEncoding((item.nom ?? '').trim()) || 'Salle PulseFit',
      address: fullAddress,
      city,
      equipments: fallbackEquipments[index],
      price: 35 + index * 8,
      photoUrl: fallbackPhotos[index]
    };
  }

  private mapApiOfferToProspectOffer(item: OfferApiItem): ProspectOffer {
    const coachFirstName = this.fixEncoding((item.coach?.prenom ?? '').trim());
    const coachLastName = this.fixEncoding((item.coach?.nom ?? '').trim());
    const coachName = `${coachFirstName} ${coachLastName}`.trim() || item.coach?.name?.trim() || 'Coach PulseFit';

    return {
      id: item.id,
      name: item.nom?.trim() || item.title?.trim() || item.name?.trim() || `Offre #${item.id}`,
      description: item.description?.trim() || item.details?.trim() || 'Offre premium PulseFit',
      price: item.prix ?? item.price ?? 0,
      coach: {
        id: item.coach?.id ?? 0,
        name: coachName,
      },
    };
  }
}
