import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';
import { SafeCharsPipe } from '../../../../core/pipe/safe-chars.pipe';

/**
 * Composant de gestion du Profil Client (Mon profil santé).
 * * @description
 * Ce composant permet au client de consulter et de mettre à jour ses informations 
 * personnelles, sportives et médicales. Il gère également le consentement 
 * de traitement des données (RGPD).
 */
@Component({
  selector: 'app-profil-client',
  standalone: true,
  imports: [CommonModule, FormsModule, SafeCharsPipe],
  templateUrl: './profil-client.html',
  styleUrl: './profil-client.scss',
})
export class ProfilClientComponent {
  /** Indicateur de chargement initial des données du profil */
  loading = true;
  /** Indicateur d'état pendant la sauvegarde des modifications */
  saving = false;
  /** Message d'erreur à afficher à l'utilisateur en cas d'échec */
  error = '';
  /** Message de succès à afficher après une mise à jour réussie */
  success = '';
  /** Identifiant unique du client connecté (extrait du token) */
  clientId: number | null = null;
  /** Objet contenant l'intégralité des données brutes du profil client */
  me: any = null;

  /** * Modèle de données lié au formulaire du profil (Two-way binding).
   * Contient les champs modifiables par l'utilisateur.
   */
  form = {
    objectifs: '',
    pathologies: '',
    telephone: '',
    adresse: '',
    niveau_sportif: 'debutant',
    rgpd_consent: false,
  };

  /**
   * Constructeur du composant ProfilClientComponent.
   * * @param {ClientService} clientService Service permettant de communiquer avec l'API clients (récupération et mise à jour).
   * @param {ChangeDetectorRef} cdr Service forçant la détection des changements d'Angular pour mettre à jour la vue.
   */
  constructor(
    private clientService: ClientService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation.
   * Récupère l'ID de l'utilisateur connecté puis charge ses informations de profil.
   */
  ngOnInit() {
    this.clientId = this.getCurrentUserId();

    if (!this.clientId) {
      this.loading = false;
      this.error = 'Impossible de récupérer votre session.';
      return;
    }

    this.clientService.getClientById(this.clientId).subscribe({
      next: (client) => {
        this.me = this.normalizeClient(client);
        this.form = {
          objectifs: this.me.objectifs || '',
          pathologies: this.me.pathologies || '',
          telephone: this.me.telephone || '',
          adresse: this.me.adresse || '',
          niveau_sportif: this.me.niveau_sportif || 'debutant',
          rgpd_consent: Boolean((this.me as any).rgpd_consent),
        };
        this.error = '';
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Impossible de charger vos informations personnelles.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Sauvegarde les modifications du profil (objectifs, santé, infos de contact).
   * Appelle l'API de mise à jour et gère les retours visuels (succès/erreur).
   */
  saveProfile() {
    if (!this.clientId) {
      return;
    }

    this.saving = true;
    this.success = '';
    this.error = '';

    this.clientService
      .updateClient(this.clientId, {
        objectifs: this.form.objectifs,
        pathologies: this.form.pathologies,
        telephone: this.form.telephone,
        adresse: this.form.adresse,
        niveau_sportif: this.form.niveau_sportif,
      })
      .subscribe({
        next: (client) => {
          this.me = { ...this.me, ...this.normalizeClient(client) };
          this.saving = false;
          this.success = 'Profil santé mis à jour.';
          this.cdr.markForCheck();
        },
        error: () => {
          this.saving = false;
          this.error = 'Impossible de sauvegarder vos informations pour le moment.';
          this.cdr.markForCheck();
        },
      });
  }

  /**
   * Met à jour le statut du consentement RGPD (traitement des données de santé).
   * * @param {boolean} consent True si le client accepte le traitement de ses données, False sinon.
   */
  updateRgpdConsent(consent: boolean) {
    if (!this.clientId) {
      return;
    }

    this.form.rgpd_consent = consent;
    this.clientService.updateRgpdConsent(this.clientId, { consent }).subscribe({
      next: () => {
        this.success = consent
          ? 'Consentement santé confirmé.'
          : 'Consentement santé révoqué.';
        this.cdr.markForCheck();
      },
      error: () => {
        this.error = 'Impossible de mettre à jour le consentement RGPD.';
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Calcule les initiales du client pour l'affichage de l'avatar.
   * * @returns {string} Les initiales en majuscules (ex: "JD" pour John Doe).
   */
  get initials() {
    const prenom = this.me?.user?.prenom || '';
    const nom = this.me?.user?.nom || '';
    return `${prenom[0] || ''}${nom[0] || ''}`.toUpperCase() || 'CL';
  }

  /**
   * Récupère le nom complet du coach attribué au client, en gérant les différents formats
   * renvoyés par l'API et en réparant l'encodage si nécessaire.
   * * @returns {string} Le nom du coach ou "Non renseigné".
   */
  get coachDisplayName() {
    const directCoach = `${this.me?.coach?.prenom ?? ''} ${this.me?.coach?.nom ?? ''}`.trim();
    const nestedCoach = `${this.me?.coach?.user?.prenom ?? ''} ${this.me?.coach?.user?.nom ?? ''}`.trim();
    return this.repairEncoding(
      directCoach ||
        nestedCoach ||
        this.me?.coach_name ||
        'Non renseigné',
    );
  }

  /**
   * Normalise l'objet client reçu de l'API en réparant les problèmes potentiels
   * de double encodage UTF-8 sur les champs textuels.
   * * @private
   * @param {any} client L'objet client brut de l'API.
   * @returns {any} L'objet client avec les textes corrigés.
   */
  private normalizeClient(client: any) {
    return {
      ...client,
      objectifs: this.repairEncoding(client?.objectifs),
      pathologies: this.repairEncoding(client?.pathologies),
      telephone: this.repairEncoding(client?.telephone),
      adresse: this.repairEncoding(client?.adresse),
      niveau_sportif: this.repairEncoding(client?.niveau_sportif),
      user: client?.user
        ? {
            ...client.user,
            prenom: this.repairEncoding(client.user?.prenom),
            nom: this.repairEncoding(client.user?.nom),
            email: this.repairEncoding(client.user?.email),
          }
        : client?.user,
      coach: client?.coach
        ? {
            ...client.coach,
            prenom: this.repairEncoding(client.coach?.prenom),
            nom: this.repairEncoding(client.coach?.nom),
            user: client.coach?.user
              ? {
                  ...client.coach.user,
                  prenom: this.repairEncoding(client.coach.user?.prenom),
                  nom: this.repairEncoding(client.coach.user?.nom),
                  email: this.repairEncoding(client.coach.user?.email),
                }
              : client.coach?.user,
          }
        : client?.coach,
      coach_name: this.repairEncoding(client?.coach_name),
    };
  }

  /**
   * Tente de réparer les problèmes de double encodage UTF-8/URI.
   * * @private
   * @param {unknown} value La chaîne potentiellement mal encodée.
   * @returns {string} La chaîne correctement décodée.
   */
  private repairEncoding(value: unknown) {
    const raw = String(value ?? '').trim();
    if (!raw) {
      return raw;
    }

    try {
      const bytes = Uint8Array.from(
        Array.from(raw).map((char) => char.charCodeAt(0) & 0xff),
      );
      const decoded = new TextDecoder('utf-8').decode(bytes);
      if (!decoded.includes('\uFFFD') && decoded !== raw) {
        return decoded;
      }
    } catch {}

    try {
      const decoded = decodeURIComponent(escape(raw));
      if (!decoded.includes('\uFFFD') && decoded !== raw) {
        return decoded;
      }
    } catch {}

    return raw;
  }

  /**
   * Extrait l'identifiant du client courant à partir du jeton d'authentification (JWT)
   * stocké dans le localStorage.
   * * @private
   * @returns {number | null} L'identifiant (numéro) ou null s'il n'est pas trouvé.
   */
  private getCurrentUserId() {
    const token =
      localStorage.getItem('access_token') || localStorage.getItem('token');

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Number(payload.userId ?? payload.user_id ?? payload.sub ?? payload.id);
    } catch {
      return null;
    }
  }
}