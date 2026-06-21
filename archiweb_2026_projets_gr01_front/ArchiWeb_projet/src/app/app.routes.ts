import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { clientGuard } from './core/guards/client.guard';
import { coachGuard } from './core/guards/coach.guard';
import { prospectGuard } from './core/guards/prospect.guard';
import { responsableGuard } from './core/guards/responsable.guard';
import { CheckoutSuccessComponent } from './features/prospect/pages/checkout-success/checkout-success.component';
import { CheckoutComponent } from './features/prospect/pages/checkout/checkout.component';
import { CoachProfileComponent } from './features/prospect/pages/coach-profile/coach-profile.component';
import { CoachSearchComponent } from './features/prospect/pages/coach-search/coach-search.component';
import { GymProfileComponent } from './features/prospect/pages/gym-profile/gym-profile.component';
import { HomeProspectComponent } from './features/prospect/pages/home-prospect/home-prospect';
import { ProspectOffresComponent } from './features/prospect/pages/prospect-offres/prospect-offres.component';

/**
 * Configuration principale des routes de l'application.
 * * @description
 * Définit la hiérarchie de navigation de la plateforme ArchiWeb.
 * Utilise le chargement différé (Lazy Loading) pour optimiser les performances
 * et sécurise les accès via des gardiens (Guards) basés sur les rôles utilisateurs.
 */
export const routes: Routes = [
  /** Route vers la page de connexion */
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login').then((m) => m.Login),
  },
  /** Route vers la page d'inscription */
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/pages/register/register').then(
        (m) => m.RegisterComponent,
      ),
  },
  /** Route vers la liste globale des clients (CRM) */
  {
    path: 'clients',
    loadComponent: () =>
      import('./features/crm/pages/client-list/client-list').then(
        (m) => m.ClientList,
      ),
      runGuardsAndResolvers: 'paramsOrQueryParamsChange',
  },
  /** Route vers le détail d'un client spécifique */
  {
    path: 'clients/:id',
    loadComponent: () =>
      import('./features/crm/pages/client-detail/client-detail').then(
        (m) => m.ClientDetail,
      ),
    runGuardsAndResolvers: 'paramsOrQueryParamsChange',
  },
  /** * Espace Client 
   * @auth clientGuard
   */
  {
    path: 'client',
    canActivate: [clientGuard],
    loadComponent: () =>
      import('./features/client/pages/client-layout/client-layout').then(
        (m) => m.ClientLayoutComponent,
      ),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/client/pages/accueil-client/accueil').then((m) => m.Accueil),
      },
      {
        path: 'profil',
        loadComponent: () =>
          import('./features/client/pages/profil-client/profil-client').then(
            (m) => m.ProfilClientComponent,
          ),
      },
      {
        path: 'planning',
        loadComponent: () =>
          import(
            './features/client/pages/client-training/client-training'
          ).then((m) => m.ClientTrainingComponent),
      },
      {
        path: 'entrainement',
        loadComponent: () =>
          import('./features/client/pages/client-planning/client-planning').then(
            (m) => m.ClientPlanningComponent,
          ),
      },
      {
        path: 'boutique',
        loadComponent: () =>
          import('./features/client/pages/client-shop/client-shop').then(
            (m) => m.ClientShopComponent,
          ),
      },
      {
        path: 'checkout',
        loadComponent: () =>
          import('./features/client/pages/client-checkout/client-checkout').then(
            (m) => m.ClientCheckoutComponent,
          ),
      },
      {
        path: 'messages',
        loadComponent: () =>
          import('./features/client/pages/client-messages/client-messages').then(
            (m) => m.ClientMessagesComponent,
          ),
      },
    ],
  },
  /** Redirections de confort pour les clients */
  { path: 'accueil', redirectTo: 'client/dashboard', pathMatch: 'full' },
  { path: 'profil', redirectTo: 'client/profil', pathMatch: 'full' },
  /** * Espace Administration 
   * @auth adminGuard
   */
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/pages/admin-layout/admin-layout').then(
        (m) => m.AdminLayout,
      ),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/components/admin-dashboard/admin-dashboard').then(
            (m) => m.AdminDashboard,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/components/admin-user-list/admin-user-list').then(
            (m) => m.AdminUserList,
          ),
      },
      {
        path: 'offers',
        loadComponent: () =>
          import('./features/admin/components/admin-offer-list/admin-offer-list').then(
            (m) => m.AdminOfferList,
          ),
      },
      {
        path: 'events',
        loadComponent: () =>
          import('./features/admin/components/admin-event-list/admin-event-list').then(
            (m) => m.AdminEventList,
          ),
      },
      {
        path: 'salles',
        loadComponent: () =>
          import(
            './features/shared/admin-responsable-salle-list/admin-responsable-salle-list'
          ).then((m) => m.AdminResponsableSalleList),
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('./features/admin/components/admin-client-list/admin-client-list').then(
            (m) => m.AdminClientList,
          ),
      },
      {
        path: 'tags',
        loadComponent: () =>
          import('./features/admin/components/admin-tag-list/admin-tag-list').then(
            (m) => m.AdminTagList,
          ),
      },
      {
        path: 'billing',
        loadComponent: () =>
          import('./features/admin/components/admin-billing-list/admin-billing-list').then(
            (m) => m.AdminBillingList,
          ),
      },
      {
        path: 'contracts',
        loadComponent: () =>
          import('./features/admin/components/admin-contract-list/admin-contract-list').then(
            (m) => m.AdminContractList,
          ),
      },
      {
        path: 'exercises',
        loadComponent: () =>
          import('./features/admin/components/admin-exercise-list/admin-exercise-list').then(
            (m) => m.AdminExerciseList,
          ),
      },
      {
        path: 'programmes',
        loadComponent: () =>
          import('./features/admin/components/admin-programme-list/admin-programme-list').then(
            (m) => m.AdminProgrammeList,
          ),
      },
    ],
  },
  /** * Espace Responsable de Salle 
   * @auth responsableGuard
   */
  {
    path: 'responsable',
    canActivate: [responsableGuard],
    loadComponent: () =>
      import('./features/responsable/pages/responsable-layout/responsable-layout').then(
        (m) => m.ResponsableLayout,
      ),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import(
            './features/responsable/components/responsable-dashboard/responsable-dashboard'
          ).then((m) => m.ResponsableDashboard),
      },
      {
        path: 'salles',
        loadComponent: () =>
          import(
            './features/shared/admin-responsable-salle-list/admin-responsable-salle-list'
          ).then((m) => m.AdminResponsableSalleList),
      },
      {
        path: 'coaches',
        loadComponent: () =>
          import(
            './features/responsable/components/responsable-coach-list/responsable-coach-list'
          ).then((m) => m.ResponsableCoachList),
      },
      {
        path: 'clients',
        loadComponent: () =>
          import(
            './features/responsable/components/responsable-client-list/responsable-client-list'
          ).then((m) => m.ResponsableClientList),
      },
      {
        path: 'seances',
        loadComponent: () =>
          import(
            './features/responsable/components/responsable-planning/responsable-planning'
          ).then((m) => m.ResponsablePlanning),
      },
    ],
  },
  /** * Espace Coach 
   * @auth coachGuard
   */
  {
    path: 'coach',
    canActivate: [coachGuard],
    loadComponent: () =>
      import('./features/coach/pages/coach-layout/coach-layout').then(
        (m) => m.CoachLayout,
      ),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/coach/components/coach-dashboard/coach-dashboard').then(
            (m) => m.CoachDashboard,
          ),
      },
      {
        path: 'clients',
        loadComponent: () =>
          import(
            './features/coach/components/coach-client-list/coach-client-list'
          ).then((m) => m.CoachClientList),
      },
      {
        path: 'agenda',
        loadComponent: () =>
          import('./features/coach/components/coach-calendar/coach-calendar').then(
            (m) => m.CoachCalendar,
          ),
      },
      {
        path: 'exercises',
        loadComponent: () =>
          import(
            './features/coach/components/coach-exercise-list/coach-exercise-list'
          ).then((m) => m.CoachExerciseList),
      },
      {
        path: 'tracking',
        loadComponent: () =>
          import(
            './features/coach/components/coach-tracking-view/coach-tracking-view'
          ).then((m) => m.CoachTrackingView),
      },
      {
        path: 'billing',
        loadComponent: () =>
          import('./features/coach/components/coach-billing/coach-billing').then(
            (m) => m.CoachBilling,
          ),
      },
    ],
  },
  /** Liste publique des offres */
  {
    path: 'offers',
    loadComponent: () =>
      import('./features/offers/pages/offer-list/offer-list.component').then(
        (m) => m.OfferListComponent,
      ),
  },
  /** * Espace Prospect (Tunnel de vente) 
   * @auth prospectGuard
   */
  {
    path: 'prospect',
    canActivate: [prospectGuard],
    children: [
      { path: '', component: HomeProspectComponent },
      { path: 'home', component: HomeProspectComponent },
      { path: 'search', component: CoachSearchComponent },
      { path: 'offres', component: ProspectOffresComponent },
      { path: 'coach/:name', component: CoachProfileComponent },
      { path: 'gym/:id', component: GymProfileComponent },
      { path: 'checkout', component: CheckoutComponent },
      { path: 'checkout/success', component: CheckoutSuccessComponent },
    ],
  },
  /** Raccourci vers le profil client */
  { path: 'me', redirectTo: 'client/profil', pathMatch: 'full' },
  /** Page d'atterrissage (Landing Page) */
  {
    path: '',
    loadComponent: () =>
      import('./features/accueil/pages/landing-page/landing-page.component').then(
        (m) => m.LandingPageComponent,
      ),
  },
  /** Gestion des routes inconnues (404) */
  { path: '**', redirectTo: 'login' },
];
