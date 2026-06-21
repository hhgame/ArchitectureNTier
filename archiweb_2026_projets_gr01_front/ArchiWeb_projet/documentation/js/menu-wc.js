'use strict';

customElements.define('compodoc-menu', class extends HTMLElement {
    constructor() {
        super();
        this.isNormalMode = this.getAttribute('mode') === 'normal';
    }

    connectedCallback() {
        this.render(this.isNormalMode);
    }

    render(isNormalMode) {
        let tp = lithtml.html(`
        <nav>
            <ul class="list">
                <li class="title">
                    <a href="index.html" data-type="index-link">archi-web-projet documentation</a>
                </li>

                <li class="divider"></li>
                ${ isNormalMode ? `<div id="book-search-input" role="search"><input type="text" placeholder="Type to search"></div>` : '' }
                <li class="chapter">
                    <a data-type="chapter-link" href="index.html"><span class="icon ion-ios-home"></span>Getting started</a>
                    <ul class="links">
                                <li class="link">
                                    <a href="overview.html" data-type="chapter-link">
                                        <span class="icon ion-ios-keypad"></span>Overview
                                    </a>
                                </li>

                            <li class="link">
                                <a href="index.html" data-type="chapter-link">
                                    <span class="icon ion-ios-paper"></span>
                                        README
                                </a>
                            </li>
                                <li class="link">
                                    <a href="dependencies.html" data-type="chapter-link">
                                        <span class="icon ion-ios-list"></span>Dependencies
                                    </a>
                                </li>
                                <li class="link">
                                    <a href="properties.html" data-type="chapter-link">
                                        <span class="icon ion-ios-apps"></span>Properties
                                    </a>
                                </li>

                    </ul>
                </li>
                    <li class="chapter modules">
                        <a data-type="chapter-link" href="modules.html">
                            <div class="menu-toggler linked" data-bs-toggle="collapse" ${ isNormalMode ?
                                'data-bs-target="#modules-links"' : 'data-bs-target="#xs-modules-links"' }>
                                <span class="icon ion-ios-archive"></span>
                                <span class="link-name">Modules</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                        </a>
                        <ul class="links collapse " ${ isNormalMode ? 'id="modules-links"' : 'id="xs-modules-links"' }>
                            <li class="link">
                                <a href="modules/OffersModule.html" data-type="entity-link" >OffersModule</a>
                            </li>
                            <li class="link">
                                <a href="modules/OffersRoutingModule.html" data-type="entity-link" >OffersRoutingModule</a>
                            </li>
                </ul>
                </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#components-links"' :
                            'data-bs-target="#xs-components-links"' }>
                            <span class="icon ion-md-cog"></span>
                            <span>Components</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="components-links"' : 'id="xs-components-links"' }>
                            <li class="link">
                                <a href="components/Accueil.html" data-type="entity-link" >Accueil</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminBillingList.html" data-type="entity-link" >AdminBillingList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminClientList.html" data-type="entity-link" >AdminClientList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminContractList.html" data-type="entity-link" >AdminContractList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminDashboard.html" data-type="entity-link" >AdminDashboard</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminEventList.html" data-type="entity-link" >AdminEventList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminExerciseList.html" data-type="entity-link" >AdminExerciseList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminLayout.html" data-type="entity-link" >AdminLayout</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminOfferList.html" data-type="entity-link" >AdminOfferList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminProgrammeList.html" data-type="entity-link" >AdminProgrammeList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminResponsableSalleList.html" data-type="entity-link" >AdminResponsableSalleList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminTagList.html" data-type="entity-link" >AdminTagList</a>
                            </li>
                            <li class="link">
                                <a href="components/AdminUserList.html" data-type="entity-link" >AdminUserList</a>
                            </li>
                            <li class="link">
                                <a href="components/App.html" data-type="entity-link" >App</a>
                            </li>
                            <li class="link">
                                <a href="components/CheckoutComponent.html" data-type="entity-link" >CheckoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CheckoutSuccessComponent.html" data-type="entity-link" >CheckoutSuccessComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientCheckoutComponent.html" data-type="entity-link" >ClientCheckoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientDetail.html" data-type="entity-link" >ClientDetail</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientLayoutComponent.html" data-type="entity-link" >ClientLayoutComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientList.html" data-type="entity-link" >ClientList</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientMessagesComponent.html" data-type="entity-link" >ClientMessagesComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientPlanningComponent.html" data-type="entity-link" >ClientPlanningComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientShopComponent.html" data-type="entity-link" >ClientShopComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ClientTrainingComponent.html" data-type="entity-link" >ClientTrainingComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachBilling.html" data-type="entity-link" >CoachBilling</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachCalendar.html" data-type="entity-link" >CoachCalendar</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachClientList.html" data-type="entity-link" >CoachClientList</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachDashboard.html" data-type="entity-link" >CoachDashboard</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachExerciseList.html" data-type="entity-link" >CoachExerciseList</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachLayout.html" data-type="entity-link" >CoachLayout</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachProfileComponent.html" data-type="entity-link" >CoachProfileComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachSearchComponent.html" data-type="entity-link" >CoachSearchComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/CoachTrackingView.html" data-type="entity-link" >CoachTrackingView</a>
                            </li>
                            <li class="link">
                                <a href="components/GymProfileComponent.html" data-type="entity-link" >GymProfileComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/HomeProspectComponent.html" data-type="entity-link" >HomeProspectComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/LandingPageComponent.html" data-type="entity-link" >LandingPageComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/Login.html" data-type="entity-link" >Login</a>
                            </li>
                            <li class="link">
                                <a href="components/OfferListComponent.html" data-type="entity-link" >OfferListComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ProfilClientComponent.html" data-type="entity-link" >ProfilClientComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ProfilClientComponent-1.html" data-type="entity-link" >ProfilClientComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ProspectOffresComponent.html" data-type="entity-link" >ProspectOffresComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/QuoteRequestModalComponent.html" data-type="entity-link" >QuoteRequestModalComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/RegisterComponent.html" data-type="entity-link" >RegisterComponent</a>
                            </li>
                            <li class="link">
                                <a href="components/ResponsableClientList.html" data-type="entity-link" >ResponsableClientList</a>
                            </li>
                            <li class="link">
                                <a href="components/ResponsableCoachList.html" data-type="entity-link" >ResponsableCoachList</a>
                            </li>
                            <li class="link">
                                <a href="components/ResponsableDashboard.html" data-type="entity-link" >ResponsableDashboard</a>
                            </li>
                            <li class="link">
                                <a href="components/ResponsableLayout.html" data-type="entity-link" >ResponsableLayout</a>
                            </li>
                            <li class="link">
                                <a href="components/ResponsablePlanning.html" data-type="entity-link" >ResponsablePlanning</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#injectables-links"' :
                                'data-bs-target="#xs-injectables-links"' }>
                                <span class="icon ion-md-arrow-round-down"></span>
                                <span>Injectables</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="injectables-links"' : 'id="xs-injectables-links"' }>
                                <li class="link">
                                    <a href="injectables/Api.html" data-type="entity-link" >Api</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/Auth.html" data-type="entity-link" >Auth</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/BookingRequestsService.html" data-type="entity-link" >BookingRequestsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ClientService.html" data-type="entity-link" >ClientService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/CoachLocalStateService.html" data-type="entity-link" >CoachLocalStateService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ContractBillingService.html" data-type="entity-link" >ContractBillingService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/EventService.html" data-type="entity-link" >EventService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ExerciseService.html" data-type="entity-link" >ExerciseService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/LocalClientAccessService.html" data-type="entity-link" >LocalClientAccessService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/MessageRequestsService.html" data-type="entity-link" >MessageRequestsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/OfferService.html" data-type="entity-link" >OfferService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ProductRequestsService.html" data-type="entity-link" >ProductRequestsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ProgrammeService.html" data-type="entity-link" >ProgrammeService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ProspectDataService.html" data-type="entity-link" >ProspectDataService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SalleService.html" data-type="entity-link" >SalleService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TagService.html" data-type="entity-link" >TagService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TrackingStatsService.html" data-type="entity-link" >TrackingStatsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UserService.html" data-type="entity-link" >UserService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#interfaces-links"' :
                            'data-bs-target="#xs-interfaces-links"' }>
                            <span class="icon ion-md-information-circle-outline"></span>
                            <span>Interfaces</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? ' id="interfaces-links"' : 'id="xs-interfaces-links"' }>
                            <li class="link">
                                <a href="interfaces/ArchivedClientState.html" data-type="entity-link" >ArchivedClientState</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Client.html" data-type="entity-link" >Client</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ClientBookedEvent.html" data-type="entity-link" >ClientBookedEvent</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachAgendaNotice.html" data-type="entity-link" >CoachAgendaNotice</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachAlert.html" data-type="entity-link" >CoachAlert</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachAvailabilityCard.html" data-type="entity-link" >CoachAvailabilityCard</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachAvailabilityRow.html" data-type="entity-link" >CoachAvailabilityRow</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachBookingFollowUp.html" data-type="entity-link" >CoachBookingFollowUp</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachEventFollowUp.html" data-type="entity-link" >CoachEventFollowUp</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachPartnership.html" data-type="entity-link" >CoachPartnership</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/CoachSearchApiItem.html" data-type="entity-link" >CoachSearchApiItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/DashboardNotification.html" data-type="entity-link" >DashboardNotification</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/LocalBooking.html" data-type="entity-link" >LocalBooking</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/LocalContract.html" data-type="entity-link" >LocalContract</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/MessagePayload.html" data-type="entity-link" >MessagePayload</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/Offer.html" data-type="entity-link" >Offer</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/OfferApiItem.html" data-type="entity-link" >OfferApiItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PlanningCoachFilter.html" data-type="entity-link" >PlanningCoachFilter</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PlanningDayFilter.html" data-type="entity-link" >PlanningDayFilter</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PlanningEvent.html" data-type="entity-link" >PlanningEvent</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/PlanningGroup.html" data-type="entity-link" >PlanningGroup</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectCheckoutItem.html" data-type="entity-link" >ProspectCheckoutItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectCoach.html" data-type="entity-link" >ProspectCoach</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectCoachReference.html" data-type="entity-link" >ProspectCoachReference</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectFavoriteCoach.html" data-type="entity-link" >ProspectFavoriteCoach</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectFreeProgram.html" data-type="entity-link" >ProspectFreeProgram</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectGym.html" data-type="entity-link" >ProspectGym</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectOffer.html" data-type="entity-link" >ProspectOffer</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectRecentSearch.html" data-type="entity-link" >ProspectRecentSearch</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/ProspectReview.html" data-type="entity-link" >ProspectReview</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/RevenueTrendPoint.html" data-type="entity-link" >RevenueTrendPoint</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SalleApiItem.html" data-type="entity-link" >SalleApiItem</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SelectedProduct.html" data-type="entity-link" >SelectedProduct</a>
                            </li>
                            <li class="link">
                                <a href="interfaces/SessionMixItem.html" data-type="entity-link" >SessionMixItem</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#pipes-links"' :
                                'data-bs-target="#xs-pipes-links"' }>
                                <span class="icon ion-md-add"></span>
                                <span>Pipes</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="pipes-links"' : 'id="xs-pipes-links"' }>
                                <li class="link">
                                    <a href="pipes/SafeCharsPipe.html" data-type="entity-link" >SafeCharsPipe</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#miscellaneous-links"'
                            : 'data-bs-target="#xs-miscellaneous-links"' }>
                            <span class="icon ion-ios-cube"></span>
                            <span>Miscellaneous</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="miscellaneous-links"' : 'id="xs-miscellaneous-links"' }>
                            <li class="link">
                                <a href="miscellaneous/functions.html" data-type="entity-link">Functions</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/typealiases.html" data-type="entity-link">Type aliases</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/variables.html" data-type="entity-link">Variables</a>
                            </li>
                        </ul>
                    </li>
                        <li class="chapter">
                            <a data-type="chapter-link" href="routes.html"><span class="icon ion-ios-git-branch"></span>Routes</a>
                        </li>
                    <li class="chapter">
                        <a data-type="chapter-link" href="coverage.html"><span class="icon ion-ios-stats"></span>Documentation coverage</a>
                    </li>
                    <li class="divider"></li>
                    <li class="copyright">
                        Documentation generated using <a href="https://compodoc.app/" target="_blank" rel="noopener noreferrer">
                            <img data-src="images/compodoc-vectorise.png" class="img-responsive" data-type="compodoc-logo">
                        </a>
                    </li>
            </ul>
        </nav>
        `);
        this.innerHTML = tp.strings;
    }
});