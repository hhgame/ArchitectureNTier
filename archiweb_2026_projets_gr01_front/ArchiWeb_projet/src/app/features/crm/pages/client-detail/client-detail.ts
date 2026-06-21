import { Component, ChangeDetectorRef, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';

/**
 * Composant de Détail d'un Client (CRM).
 * * @description
 * Ce composant permet de visualiser et de modifier la fiche complète d'un client.
 * Il gère la récupération des données par ID, la correction d'encodage des caractères spéciaux
 * et la mise à jour des informations (objectifs, santé, coordonnées).
 * * ### Fonctionnalités clés :
 * 1. **Récupération (GET)** : Charge les données via {@link ClientService}.
 * 2. **Sanitisation** : Nettoie les caractères spéciaux (Mojibake) via `fixEncoding`.
 * 3. **Sauvegarde (PATCH)** : Envoie les modifications via {@link ClientService}.
 */
@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './client-detail.html',
  styleUrl: './client-detail.scss',
})
export class ClientDetail implements OnInit, OnDestroy {
  /** Objet contenant les données du client chargé */
  client: any = null;
  
  /** Indicateur d'état de chargement */
  loading = true;
  
  /** Message d'erreur éventuel à afficher */
  error = '';
  
  /** Souscription au paramètre de route pour éviter les fuites de mémoire */
  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clientService: ClientService,
    private cdr: ChangeDetectorRef
  ) {}

  /**
   * Initialisation du composant.
   * @description Écoute les changements de l'ID dans l'URL pour charger le client correspondant.
   */
  ngOnInit() {
    console.log('ClientDetail ngOnInit called');
    
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      console.log('Route param ID:', idParam);
      
      if (idParam) {
        const id = Number(idParam);
        if (!isNaN(id)) {
          this.fetchClient(id);
        } else {
          this.error = 'Invalid client ID';
          this.loading = false;
        }
      }
    });
  }

  /**
   * Nettoyage du composant.
   * @description Désabonne la souscription à la route.
   */
  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }

  /**
   * Récupère les données du client depuis le ClientService.
   * @param id L'identifiant unique du client (user_id).
   * @private
   */
  private fetchClient(id: number) {
    console.log('Fetching client with ID:', id);
    
    this.loading = true;
    this.error = '';
    this.client = null;

    this.clientService.getClientById(id).pipe(
      map((data: any) => this.fixEncoding(data))
    ).subscribe({
      next: (data) => {
        console.log('Client data received:', data);
        this.client = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        console.error('CLIENT DETAIL ERROR', e);
        
        if (e.status === 401) {
          this.error = 'Session expirée. Veuillez vous reconnecter.';
        } else {
          this.error = 'Client introuvable ou erreur serveur.';
        }
        
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Utilitaire de correction d'encodage (Fix UTF-8 Mojibake).
   * @description Parcourt récursivement l'objet pour remplacer les séquences de caractères corrompues.
   * @param obj Chaîne, tableau ou objet à traiter.
   * @private
   */
  private fixEncoding(obj: any): any {
    if (typeof obj === 'string') {
      return obj
        .replace(/Ã©/g, 'é')
        .replace(/Ã¨/g, 'è')
        .replace(/Ãª/g, 'ê')
        .replace(/Ã /g, 'à')
        .replace(/Ã¢/g, 'â')
        .replace(/Ã´/g, 'ô')
        .replace(/Ã¹/g, 'ù')
        .replace(/Ã»/g, 'û')
        .replace(/Ã§/g, 'ç')
        .replace(/Ã®/g, 'î')
        .replace(/Ã¯/g, 'ï')
        .replace(/Ã‰/g, 'É')
        .replace(/Ãˆ/g, 'È')
        .replace(/Ã‡/g, 'Ç')
        .replace(/Ã€/g, 'À');
    } else if (Array.isArray(obj)) {
      return obj.map(item => this.fixEncoding(item));
    } else if (obj !== null && typeof obj === 'object') {
      const fixed: any = {};
      for (const key in obj) {
        fixed[key] = this.fixEncoding(obj[key]);
      }
      return fixed;
    }
    return obj;
  }

  /**
   * Sauvegarde les modifications apportées au client.
   * @description Extrait les champs modifiables et appelle la méthode `updateClient` du service.
   */
  save() {
    if (!this.client) {
      console.warn('No client data to save');
      return;
    }

    const id = this.client.user_id;
    console.log('Saving client:', id);

    const updateData = {
      telephone: this.client.telephone,
      adresse: this.client.adresse,
      date_naissance: this.client.date_naissance,
      objectifs: this.client.objectifs,
      pathologies: this.client.pathologies,
      niveau_sportif: this.client.niveau_sportif,
    };

    this.clientService.updateClient(id, updateData)
      .subscribe({
        next: () => {
          console.log('Client updated successfully');
          alert('Saved ✅');
        },
        error: (e) => {
          console.error('UPDATE ERROR', e);
          if (e.status === 401) {
            alert('Session expirée ❌');
          } else {
            alert('Update failed ❌');
          }
        },
      });
  }

  /**
   * Retourne à la liste des clients.
   */
  back() {
    this.router.navigateByUrl('/clients');
  }
}