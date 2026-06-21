import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../../../core/services/RequetesServices/client.service';

/**
 * Composant de Liste des Clients (Dashboard CRM).
 * * @description
 * Ce composant gère l'affichage global de la clientèle pour les profils autorisés (Coach/Admin).
 * Il permet de :
 * 1. Lister l'ensemble des clients via le {@link ClientService}.
 * 2. Effectuer une recherche dynamique par nom, prénom ou email.
 * 3. Naviguer vers le détail d'un client spécifique.
 * 4. Gérer les états visuels (chargement, erreur, liste vide).
 */
@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './client-list.html',
  styleUrl: './client-list.scss',
})
export class ClientList implements OnInit {
  /** * Liste complète des clients récupérée depuis le serveur.
   * Sert de référence pour les opérations de filtrage.
   */
  clients: any[] = [];
  
  /** * Liste des clients actuellement affichée à l'écran.
   * Cette liste varie en fonction du {@link searchTerm}.
   */
  filteredClients: any[] = [];
  
  /** * Terme de recherche lié au champ de saisie HTML.
   * Utilisé dans la méthode {@link filterClients}.
   */
  searchTerm = '';

  /** * État de chargement asynchrone.
   * Si `true`, l'interface affiche généralement un spinner ou un squelette de chargement.
   */
  loading = false;

  /** * Stocke le message d'erreur en cas d'échec de la requête API.
   */
  error = '';

  constructor(
    private clientService: ClientService,
    private cdr: ChangeDetectorRef 
  ) {}

  /**
   * Cycle de vie initial : lance le chargement des clients dès l'affichage du composant.
   */
  ngOnInit() {
    this.loadClients();
  }

  /**
   * Récupère la liste des clients en communiquant avec le service métier.
   * * @description
   * Gère les succès (initialisation des listes) et les erreurs (statut 401 ou erreur serveur).
   * Utilise `detectChanges()` pour assurer la mise à jour de la vue en mode `OnPush` ou lors de retours asynchrones.
   */
  loadClients() {
    this.loading = true;
    this.error = '';
    
    this.clientService.getClients().subscribe({
      next: (data) => {
        console.log('Données clients reçues :', data);
        this.clients = data;
        this.filteredClients = data; 
        this.loading = false;
        
        this.cdr.detectChanges(); 
      },
      error: (err) => {
        console.error('Error loading clients:', err);
        
        if (err.status === 401) {
             this.error = 'Session expirée. Veuillez vous reconnecter.';
        } else {
             this.error = 'Impossible de charger les clients.';
        }
        
        this.loading = false;
        this.cdr.detectChanges(); 
      }
    });
  }

  /**
   * Filtre dynamiquement la liste {@link filteredClients} selon la saisie utilisateur.
   * * @description
   * La recherche n'est pas sensible à la casse et porte sur le nom, le prénom et l'email.
   * Si le champ est vide, réinitialise l'affichage avec la liste complète.
   */
  filterClients() {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredClients = this.clients;
      return;
    }

    this.filteredClients = this.clients.filter(c => 
      c.user?.nom?.toLowerCase().includes(term) ||
      c.user?.prenom?.toLowerCase().includes(term) ||
      c.user?.email?.toLowerCase().includes(term)
    );
  }

  /**
   * Déclenche un rafraîchissement manuel de la liste des clients.
   */
  refresh() {
    this.loadClients();
  }
}