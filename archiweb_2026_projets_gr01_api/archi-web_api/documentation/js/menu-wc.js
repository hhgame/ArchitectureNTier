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
                    <a href="index.html" data-type="index-link">archi-web_api documentation</a>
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
                                <a href="modules/AppModule.html" data-type="entity-link" >AppModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' : 'data-bs-target="#xs-controllers-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' :
                                            'id="xs-controllers-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' }>
                                            <li class="link">
                                                <a href="controllers/AppController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AppController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' : 'data-bs-target="#xs-injectables-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' :
                                        'id="xs-injectables-links-module-AppModule-0ecd9ee6b59d0445632dd4e7b942a9b0094d0a0e42d1c2ee02853babcb135804c735deb5f8781ef5083d17f95e516d9a7dc77825ebf2c4bc4b835455bfcaf00e"' }>
                                        <li class="link">
                                            <a href="injectables/AppService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AppService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/AuthModule.html" data-type="entity-link" >AuthModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' : 'data-bs-target="#xs-controllers-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' :
                                            'id="xs-controllers-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' }>
                                            <li class="link">
                                                <a href="controllers/AuthController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AuthController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' : 'data-bs-target="#xs-injectables-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' :
                                        'id="xs-injectables-links-module-AuthModule-db949e5481c5cd6e2be0e0a8a97d33ceb12e58edf9e979a749eac552eb2c1bbc6a31ac06ed64c2010e244701f77318692f45ed664b56e8b50e25a56ec21aad61"' }>
                                        <li class="link">
                                            <a href="injectables/AuthService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >AuthService</a>
                                        </li>
                                        <li class="link">
                                            <a href="injectables/JwtStrategy.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >JwtStrategy</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/BillingModule.html" data-type="entity-link" >BillingModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' : 'data-bs-target="#xs-controllers-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' :
                                            'id="xs-controllers-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' }>
                                            <li class="link">
                                                <a href="controllers/BillingController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >BillingController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' : 'data-bs-target="#xs-injectables-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' :
                                        'id="xs-injectables-links-module-BillingModule-f93e52dfefd67ddb6d9c7f959dc7ae798f411e41a68507e24161b333fd7232bae3ffc83a03f99153003f356832af52ac812a3d63eca60c2325f5f564904a6e39"' }>
                                        <li class="link">
                                            <a href="injectables/BillingService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >BillingService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/ChatModule.html" data-type="entity-link" >ChatModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' : 'data-bs-target="#xs-controllers-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' :
                                            'id="xs-controllers-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' }>
                                            <li class="link">
                                                <a href="controllers/ChatController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ChatController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' : 'data-bs-target="#xs-injectables-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' :
                                        'id="xs-injectables-links-module-ChatModule-53cdb424ff202a2cd5a88ac935430d6bbfae8791e843bfef058448a1292fb77e6775ddd020e684bc9df503391e92197f6e9a1fbf378c6c0b6b13b48f9de0fd5b"' }>
                                        <li class="link">
                                            <a href="injectables/ChatService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ChatService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/ClientsModule.html" data-type="entity-link" >ClientsModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' : 'data-bs-target="#xs-controllers-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' :
                                            'id="xs-controllers-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' }>
                                            <li class="link">
                                                <a href="controllers/ClientsController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ClientsController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' : 'data-bs-target="#xs-injectables-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' :
                                        'id="xs-injectables-links-module-ClientsModule-49d24c1f7db0c02f831ae98149a894001bb3e461c71145b0766669644287388d8657acb16a549a43c4591a1d48c0c2ed2d6b8c13c79acbc1fbd3efa99dd55037"' }>
                                        <li class="link">
                                            <a href="injectables/ClientsService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ClientsService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/ContractsModule.html" data-type="entity-link" >ContractsModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' : 'data-bs-target="#xs-controllers-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' :
                                            'id="xs-controllers-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' }>
                                            <li class="link">
                                                <a href="controllers/ContractsController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ContractsController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' : 'data-bs-target="#xs-injectables-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' :
                                        'id="xs-injectables-links-module-ContractsModule-2e4623236aaebb6938c97c85b498856bb9851f7d9e70b9f5329af2bbeb634a751fff508a2ffd661662e085b10b7ae136f2e31bab4dbe75313d5378638e31dff1"' }>
                                        <li class="link">
                                            <a href="injectables/ContractsService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ContractsService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/EventsModule.html" data-type="entity-link" >EventsModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' : 'data-bs-target="#xs-controllers-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' :
                                            'id="xs-controllers-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' }>
                                            <li class="link">
                                                <a href="controllers/EventsController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >EventsController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' : 'data-bs-target="#xs-injectables-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' :
                                        'id="xs-injectables-links-module-EventsModule-da2edf67b726c57c95850c437db7ef7880ce2bbff734397fbe1a8d6c7c663b6e410292fc9bee8cc358d342ee3825a0c90882d53999648ffae49a209cf576f4db"' }>
                                        <li class="link">
                                            <a href="injectables/EventsService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >EventsService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/ExercicesModule.html" data-type="entity-link" >ExercicesModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' : 'data-bs-target="#xs-controllers-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' :
                                            'id="xs-controllers-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' }>
                                            <li class="link">
                                                <a href="controllers/ExercicesController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ExercicesController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' : 'data-bs-target="#xs-injectables-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' :
                                        'id="xs-injectables-links-module-ExercicesModule-0362cd5480c65481bebfcb63a04b74513131e1d766ab5247a1c783080e0a29a3d67882c34ec5aaceda5507c52a4daec1fb7fb8cbe2d0f6e2aba83667ab202019"' }>
                                        <li class="link">
                                            <a href="injectables/ExercicesService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ExercicesService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/OffersModule.html" data-type="entity-link" >OffersModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' : 'data-bs-target="#xs-controllers-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' :
                                            'id="xs-controllers-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' }>
                                            <li class="link">
                                                <a href="controllers/OffersController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >OffersController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' : 'data-bs-target="#xs-injectables-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' :
                                        'id="xs-injectables-links-module-OffersModule-517b099fdcaaee29b9e9ce200a9ed239ebe09f9e293e51472d04d45a3798c19c27b3e9838442f3eccfba397db6a19296209a882a818d68cda69a55df205cb47b"' }>
                                        <li class="link">
                                            <a href="injectables/OffersService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >OffersService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/ProgrammesModule.html" data-type="entity-link" >ProgrammesModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' : 'data-bs-target="#xs-controllers-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' :
                                            'id="xs-controllers-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' }>
                                            <li class="link">
                                                <a href="controllers/ProgrammesController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ProgrammesController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' : 'data-bs-target="#xs-injectables-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' :
                                        'id="xs-injectables-links-module-ProgrammesModule-eac66d52f9f8e8f158c4b3e556bfc878cc0518e7b1c7081de6026c3b51d7f3fe9b400870c90c62163ad1bb311b58f0c80eb76ebfffc8de40971b5066cc3a0a21"' }>
                                        <li class="link">
                                            <a href="injectables/ProgrammesService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >ProgrammesService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/SallesModule.html" data-type="entity-link" >SallesModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' : 'data-bs-target="#xs-controllers-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' :
                                            'id="xs-controllers-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' }>
                                            <li class="link">
                                                <a href="controllers/SallesController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >SallesController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' : 'data-bs-target="#xs-injectables-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' :
                                        'id="xs-injectables-links-module-SallesModule-f90c19bdfce5c17fd2eb27a8d415b32aee8bbf545ed35489cd1a603a176ede4839d0af4e2a47d3d8a395851bfd11d79f314025d3d97bc17e00aae67aa339b327"' }>
                                        <li class="link">
                                            <a href="injectables/SallesService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >SallesService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/StatsModule.html" data-type="entity-link" >StatsModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' : 'data-bs-target="#xs-controllers-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' :
                                            'id="xs-controllers-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' }>
                                            <li class="link">
                                                <a href="controllers/StatsController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >StatsController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' : 'data-bs-target="#xs-injectables-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' :
                                        'id="xs-injectables-links-module-StatsModule-54414a809df97a989bad9aacbee7cdcaff6c816f930c8c944d910e5f780d1f3d771bc24a42d9e0cbda1737b59689285488ca26b1d2ad742fb43f760c5c404460"' }>
                                        <li class="link">
                                            <a href="injectables/StatsService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >StatsService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/TagsModule.html" data-type="entity-link" >TagsModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' : 'data-bs-target="#xs-controllers-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' :
                                            'id="xs-controllers-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' }>
                                            <li class="link">
                                                <a href="controllers/TagsController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >TagsController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' : 'data-bs-target="#xs-injectables-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' :
                                        'id="xs-injectables-links-module-TagsModule-99acd2d5ba989772242aca1a848122dfcc224447e4b304660ea1901f2d514f22f7646c8c690ef9ff166c5d0eec98d12449fbecd89697949f93de9a7acd062404"' }>
                                        <li class="link">
                                            <a href="injectables/TagsService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >TagsService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/TrackingModule.html" data-type="entity-link" >TrackingModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' : 'data-bs-target="#xs-controllers-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' :
                                            'id="xs-controllers-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' }>
                                            <li class="link">
                                                <a href="controllers/TrackingController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >TrackingController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' : 'data-bs-target="#xs-injectables-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' :
                                        'id="xs-injectables-links-module-TrackingModule-d13e4ce796d33beca6708f7505953421fb14b6667cb097a1fe721bdb14cd5e9c867e8839d7e6ceda46c8d3ab3396aa85fd833c77c4b96ed3326dbde83bfc0e16"' }>
                                        <li class="link">
                                            <a href="injectables/TrackingService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >TrackingService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                            <li class="link">
                                <a href="modules/UsersModule.html" data-type="entity-link" >UsersModule</a>
                                    <li class="chapter inner">
                                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                            'data-bs-target="#controllers-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' : 'data-bs-target="#xs-controllers-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' }>
                                            <span class="icon ion-md-swap"></span>
                                            <span>Controllers</span>
                                            <span class="icon ion-ios-arrow-down"></span>
                                        </div>
                                        <ul class="links collapse" ${ isNormalMode ? 'id="controllers-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' :
                                            'id="xs-controllers-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' }>
                                            <li class="link">
                                                <a href="controllers/UsersController.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >UsersController</a>
                                            </li>
                                        </ul>
                                    </li>
                                <li class="chapter inner">
                                    <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ?
                                        'data-bs-target="#injectables-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' : 'data-bs-target="#xs-injectables-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' }>
                                        <span class="icon ion-md-arrow-round-down"></span>
                                        <span>Injectables</span>
                                        <span class="icon ion-ios-arrow-down"></span>
                                    </div>
                                    <ul class="links collapse" ${ isNormalMode ? 'id="injectables-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' :
                                        'id="xs-injectables-links-module-UsersModule-fd65741c8b7b07c17c485c160428a07d35b5de1dd11e2054beb6cbb9728b1e58765ffabc0c2a4ed4f602ec775c30f086094fa06c0487082590658576bc7a8ae1"' }>
                                        <li class="link">
                                            <a href="injectables/UsersService.html" data-type="entity-link" data-context="sub-entity" data-context-id="modules" >UsersService</a>
                                        </li>
                                    </ul>
                                </li>
                            </li>
                </ul>
                </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#controllers-links"' :
                                'data-bs-target="#xs-controllers-links"' }>
                                <span class="icon ion-md-swap"></span>
                                <span>Controllers</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="controllers-links"' : 'id="xs-controllers-links"' }>
                                <li class="link">
                                    <a href="controllers/AppController.html" data-type="entity-link" >AppController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/AuthController.html" data-type="entity-link" >AuthController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/BillingController.html" data-type="entity-link" >BillingController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/ChatController.html" data-type="entity-link" >ChatController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/ClientsController.html" data-type="entity-link" >ClientsController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/ContractsController.html" data-type="entity-link" >ContractsController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/EventsController.html" data-type="entity-link" >EventsController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/ExercicesController.html" data-type="entity-link" >ExercicesController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/OffersController.html" data-type="entity-link" >OffersController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/ProgrammesController.html" data-type="entity-link" >ProgrammesController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/SallesController.html" data-type="entity-link" >SallesController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/StatsController.html" data-type="entity-link" >StatsController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/TagsController.html" data-type="entity-link" >TagsController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/TrackingController.html" data-type="entity-link" >TrackingController</a>
                                </li>
                                <li class="link">
                                    <a href="controllers/UsersController.html" data-type="entity-link" >UsersController</a>
                                </li>
                            </ul>
                        </li>
                        <li class="chapter">
                            <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#entities-links"' :
                                'data-bs-target="#xs-entities-links"' }>
                                <span class="icon ion-ios-apps"></span>
                                <span>Entities</span>
                                <span class="icon ion-ios-arrow-down"></span>
                            </div>
                            <ul class="links collapse " ${ isNormalMode ? 'id="entities-links"' : 'id="xs-entities-links"' }>
                                <li class="link">
                                    <a href="entities/Booking.html" data-type="entity-link" >Booking</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Chat.html" data-type="entity-link" >Chat</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Client.html" data-type="entity-link" >Client</a>
                                </li>
                                <li class="link">
                                    <a href="entities/ClientTag.html" data-type="entity-link" >ClientTag</a>
                                </li>
                                <li class="link">
                                    <a href="entities/CoachSalleAffiliation.html" data-type="entity-link" >CoachSalleAffiliation</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Contract.html" data-type="entity-link" >Contract</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Event.html" data-type="entity-link" >Event</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Exercice.html" data-type="entity-link" >Exercice</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Invoice.html" data-type="entity-link" >Invoice</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Offer.html" data-type="entity-link" >Offer</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Programme.html" data-type="entity-link" >Programme</a>
                                </li>
                                <li class="link">
                                    <a href="entities/ProgrammeExercice.html" data-type="entity-link" >ProgrammeExercice</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Salle.html" data-type="entity-link" >Salle</a>
                                </li>
                                <li class="link">
                                    <a href="entities/Tag.html" data-type="entity-link" >Tag</a>
                                </li>
                                <li class="link">
                                    <a href="entities/TrackingData.html" data-type="entity-link" >TrackingData</a>
                                </li>
                                <li class="link">
                                    <a href="entities/User.html" data-type="entity-link" >User</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#classes-links"' :
                            'data-bs-target="#xs-classes-links"' }>
                            <span class="icon ion-ios-paper"></span>
                            <span>Classes</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="classes-links"' : 'id="xs-classes-links"' }>
                            <li class="link">
                                <a href="classes/CoachStatsDto.html" data-type="entity-link" >CoachStatsDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateChatDto.html" data-type="entity-link" >CreateChatDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateClientDto.html" data-type="entity-link" >CreateClientDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateContractDto.html" data-type="entity-link" >CreateContractDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateEventDto.html" data-type="entity-link" >CreateEventDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateExerciceDto.html" data-type="entity-link" >CreateExerciceDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateOfferDto.html" data-type="entity-link" >CreateOfferDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateProgrammeDto.html" data-type="entity-link" >CreateProgrammeDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateSalleDto.html" data-type="entity-link" >CreateSalleDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateTagDto.html" data-type="entity-link" >CreateTagDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/CreateUserDto.html" data-type="entity-link" >CreateUserDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/ExerciceConsigneDto.html" data-type="entity-link" >ExerciceConsigneDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/LoginDto.html" data-type="entity-link" >LoginDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/SyncTrackingDto.html" data-type="entity-link" >SyncTrackingDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/UpdateChatDto.html" data-type="entity-link" >UpdateChatDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/UpdateClientDto.html" data-type="entity-link" >UpdateClientDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/UpdateEventDto.html" data-type="entity-link" >UpdateEventDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/UpdateExerciceDto.html" data-type="entity-link" >UpdateExerciceDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/UpdateOfferDto.html" data-type="entity-link" >UpdateOfferDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/UpdateProgrammeDto.html" data-type="entity-link" >UpdateProgrammeDto</a>
                            </li>
                            <li class="link">
                                <a href="classes/UpdateRgpdDto.html" data-type="entity-link" >UpdateRgpdDto</a>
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
                                    <a href="injectables/AppService.html" data-type="entity-link" >AppService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/AuthService.html" data-type="entity-link" >AuthService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/BillingService.html" data-type="entity-link" >BillingService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ChatService.html" data-type="entity-link" >ChatService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ClientsService.html" data-type="entity-link" >ClientsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ContractsService.html" data-type="entity-link" >ContractsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/EventsService.html" data-type="entity-link" >EventsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ExercicesService.html" data-type="entity-link" >ExercicesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/JwtAuthGuard.html" data-type="entity-link" >JwtAuthGuard</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/JwtStrategy.html" data-type="entity-link" >JwtStrategy</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/OffersService.html" data-type="entity-link" >OffersService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/ProgrammesService.html" data-type="entity-link" >ProgrammesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/SallesService.html" data-type="entity-link" >SallesService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/StatsService.html" data-type="entity-link" >StatsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TagsService.html" data-type="entity-link" >TagsService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/TrackingService.html" data-type="entity-link" >TrackingService</a>
                                </li>
                                <li class="link">
                                    <a href="injectables/UsersService.html" data-type="entity-link" >UsersService</a>
                                </li>
                            </ul>
                        </li>
                    <li class="chapter">
                        <div class="simple menu-toggler" data-bs-toggle="collapse" ${ isNormalMode ? 'data-bs-target="#guards-links"' :
                            'data-bs-target="#xs-guards-links"' }>
                            <span class="icon ion-ios-lock"></span>
                            <span>Guards</span>
                            <span class="icon ion-ios-arrow-down"></span>
                        </div>
                        <ul class="links collapse " ${ isNormalMode ? 'id="guards-links"' : 'id="xs-guards-links"' }>
                            <li class="link">
                                <a href="guards/RolesGuard.html" data-type="entity-link" >RolesGuard</a>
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
                                <a href="miscellaneous/enumerations.html" data-type="entity-link">Enums</a>
                            </li>
                            <li class="link">
                                <a href="miscellaneous/functions.html" data-type="entity-link">Functions</a>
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