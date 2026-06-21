/**
 * Modèle de données représentant une Offre commerciale (Produit ou Service).
 * * @description
 * Cette interface est synchronisée avec le DTO (Data Transfer Object) du backend.
 * Elle permet de définir les caractéristiques tarifaires, logistiques et métier 
 * de chaque item proposé dans le catalogue PulseFit.
 */
export interface Offer {
    /** * Identifiant unique de l'offre en base de données.
     * @type {number}
     */
    id: number;

    /** * Identifiant du coach créateur ou propriétaire de l'offre.
     * @type {number}
     */
    coach_id: number;

    /** * Nom commercial de l'offre (ex: "Pack 10 Séances Coaching").
     * @type {string}
     */
    name: string;

    /** * Description détaillée des bénéfices et du contenu de l'offre.
     * @type {string}
     */
    description: string;

    /** * Catégorisation métier de l'item. 
     * Détermine la logique de traitement lors de l'achat :
     * - `pack_seance` : Crédite des unités de séances.
     * - `abonnement` : Définit une période de validité.
     * - `produit_physique` : Nécessite une gestion de stock.
     * - `programme_digital` : Débloque un accès contenu.
     * @type {'pack_seance' | 'abonnement' | 'produit_physique' | 'programme_digital'}
     */
    type_item: 'pack_seance' | 'abonnement' | 'produit_physique' | 'programme_digital';

    /** * Prix de vente unitaire (Généralement stocké en montant HT ou TTC selon la logique backend).
     * @type {number}
     */
    price: number;

    /** * Taux de TVA applicable (ex: 20 pour 20%).
     * @type {number}
     */
    taux_tva: number;

    /** * Nombre de séances incluses dans l'offre. 
     * Principalement utilisé pour le type `pack_seance`.
     * @type {number}
     */
    session_count: number; 

    /** * Durée de validité de l'offre exprimée en jours.
     * Principalement utilisé pour le type `abonnement`.
     * @type {number}
     */
    duree_jours: number;

    /** * Statut de visibilité de l'offre. 
     * Si `false`, l'offre n'apparaît plus dans le catalogue public.
     * @type {boolean}
     */
    is_active: boolean;

    /** * (Optionnel) Objet contenant les informations d'identité du coach rattaché.
     * Peuplé lors des jointures SQL (Eager Loading).
     * @type {Object}
     * @property {string} prenom - Prénom du coach.
     * @property {string} nom - Nom de famille du coach.
     */
    coach?: {
        prenom: string;
        nom: string;
    };
}