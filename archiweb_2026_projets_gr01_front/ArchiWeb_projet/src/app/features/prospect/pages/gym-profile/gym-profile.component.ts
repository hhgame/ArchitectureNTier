import { CommonModule, Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProspectDataService, ProspectGym } from '../../services/prospect-data.service';

/**
 * Composant affichant le profil détaillé d'une salle de sport (Gym) pour un prospect.
 * * @description
 * Ce composant permet à un prospect de consulter les informations d'une salle spécifique 
 * (nom, adresse, équipements, présentation). 
 * Il gère la récupération des données de la salle de manière optimisée via l'état du routeur 
 * (history.state) ou par un appel API si la page est rechargée directement.
 */
@Component({
  selector: 'app-gym-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './gym-profile.component.html'
})
export class GymProfileComponent implements OnInit {
  /** * Données de la salle de sport actuellement affichée. 
   * Vaut `null` tant que les données ne sont pas chargées ou trouvées.
   */
  gym: ProspectGym | null = null;

  /**
   * Constructeur du composant GymProfileComponent.
   * * @param {Location} location Service pour gérer la navigation dans l'historique du navigateur (bouton retour).
   * @param {ActivatedRoute} route Service fournissant l'accès aux paramètres de l'URL active.
   * @param {Router} router Service de navigation Angular.
   * @param {ProspectDataService} prospectDataService Service gérant l'état et les données des prospects (salles de sport).
   */
  constructor(
    private readonly location: Location,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly prospectDataService: ProspectDataService
  ) {}

  /**
   * Hook de cycle de vie appelé à l'initialisation du composant.
   * * @description
   * 1. Tente d'abord de récupérer les données de la salle depuis l'état de navigation (`history.state`) 
   * pour éviter un appel réseau inutile si l'utilisateur vient de la page de recherche.
   * 2. Si les données n'y sont pas (ex: rafraîchissement de la page), récupère l'ID dans l'URL 
   * et effectue une requête pour chercher la salle correspondante.
   * 3. Si la salle est introuvable ou si l'ID est invalide, redirige vers la recherche.
   */
  ngOnInit(): void {
    const selectedGymFromState = history.state?.gym as ProspectGym | undefined;
    const gymId = Number(this.route.snapshot.paramMap.get('id'));

    // Optimisation : Utilise les données passées lors de la navigation si elles correspondent
    if (selectedGymFromState && (!Number.isFinite(gymId) || selectedGymFromState.id === gymId)) {
      this.gym = selectedGymFromState;
      return;
    }

    // Sécurité : Redirige si l'ID dans l'URL n'est pas un nombre valide
    if (!Number.isFinite(gymId)) {
      this.router.navigate(['/prospect/search']);
      return;
    }

    // Fallback : Appel API pour récupérer les salles et trouver celle qui correspond
    this.prospectDataService.getGyms().subscribe({
      next: (gyms) => {
        const foundGym = gyms.find((item) => item.id === gymId) ?? null;
        if (!foundGym) {
          this.router.navigate(['/prospect/search']);
          return;
        }
        this.gym = foundGym;
      },
      error: () => {
        this.router.navigate(['/prospect/search']);
      }
    });
  }

  /**
   * Génère un texte de présentation dynamique pour la salle de sport.
   * * @description
   * Si la ville de la salle est renseignée, elle est incluse dans la description. 
   * Sinon, une phrase générique est retournée.
   * * @returns {string} Le texte de présentation formaté.
   */
  get presentationText(): string {
    if (!this.gym) {
      return '';
    }

    const city = this.gym.city?.trim();
    if (city) {
      return `${this.gym.name} vous accueille a ${city} avec des espaces adaptes a une pratique sportive reguliere.`;
    }

    return `${this.gym.name} propose un espace sportif complet avec des equipements adaptes a differents objectifs d'entrainement.`;
  }

  /**
   * Retourne à la page précédente dans l'historique de navigation du navigateur.
   */
  goBack(): void {
    this.location.back();
  }
}