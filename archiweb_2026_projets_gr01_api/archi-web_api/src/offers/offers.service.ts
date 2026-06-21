import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Offer } from './entities/offer.entity';
import { CreateOfferDto } from './dto/create-offer.dto';
import { UpdateOfferDto } from './dto/update-offer.dto';

/**
 * Service gérant la logique métier du catalogue d'offres (produits, abonnements, packs).
 * * @description
 * Ce service permet de gérer les différentes offres commerciales de la plateforme. 
 * Il inclut la gestion des stocks pour les produits physiques, les droits d'accès 
 * par coach et les opérations administratives globales.
 */
@Injectable()
export class OffersService {
  /**
   * Constructeur du service OffersService.
   * * @param {Repository<Offer>} offerRepository Le dépôt TypeORM injecté pour l'entité Offer.
   */
  constructor(
    @InjectRepository(Offer)
    private readonly offerRepository: Repository<Offer>,
  ) {}

  /**
   * Crée une nouvelle offre dans le catalogue.
   * * @param {CreateOfferDto} createOfferDto Données de l'offre (nom, prix, type, etc.).
   * @param {number} coachId Identifiant du coach créateur de l'offre.
   * @returns {Promise<Offer>} L'offre créée et sauvegardée.
   */
  create(createOfferDto: CreateOfferDto, coachId: number) {
    const newOffer = this.offerRepository.create({
      ...createOfferDto,
      coach_id: coachId,
    });
    return this.offerRepository.save(newOffer);
  }

  /**
   * Met à jour une offre existante avec vérification de propriété.
   * * @description
   * Seul le coach ayant créé l'offre (ou un administrateur via une autre méthode) 
   * peut modifier cette ressource.
   * * @param {number} id Identifiant de l'offre.
   * @param {UpdateOfferDto} updateOfferDto Champs à modifier.
   * @param {number} coachId Identifiant du coach effectuant la modification.
   * @returns {Promise<Offer>} L'offre mise à jour.
   * @throws {Error} Si l'offre est introuvable ou n'appartient pas au coach.
   */
  async update(id: number, updateOfferDto: UpdateOfferDto, coachId: number) {
    const offer = await this.offerRepository.findOne({ 
      where: { id, coach_id: coachId } 
    });
  
    if (!offer) {
      throw new Error("Offre non trouvée ou vous n'avez pas l'autorisation");
    }
  
    Object.assign(offer, updateOfferDto);
  
    return await this.offerRepository.save(offer);
  }

  /**
   * Met à jour une offre sans restriction de propriété (Action Admin).
   * * @param {number} id Identifiant de l'offre.
   * @param {UpdateOfferDto} updateOfferDto Champs à modifier.
   * @returns {Promise<Offer>} L'offre mise à jour.
   * @throws {Error} Si l'offre est introuvable.
   */
  async updateAdmin(id: number, updateOfferDto: UpdateOfferDto) {
    const offer = await this.offerRepository.findOne({ 
      where: {id} 
    });
  
    if (!offer) {
      throw new Error("Offre non trouvée ou vous n'avez pas l'autorisation");
    }
  
    Object.assign(offer, updateOfferDto);
  
    return await this.offerRepository.save(offer);
  }

  /**
   * Récupère toutes les offres actives du catalogue.
   * * @description
   * Utilisé principalement pour l'affichage côté client (boutique/tarifs).
   * * @returns {Promise<Offer[]>} Liste des offres filtrées par is_active: true.
   */
  async findAll() {
    return await this.offerRepository.find({
      relations: ['coach'], 
      where: { is_active: true }
    });
  }

  /**
   * Récupère l'intégralité du catalogue, y compris les offres inactives.
   * * @description
   * Réservé à l'interface de gestion administrative.
   * * @returns {Promise<Offer[]>} Liste complète des offres.
   */
  async findAllAdmin() {
    return await this.offerRepository.find({
      relations: ['coach'], 
    });
  }

  /**
   * Supprime une offre avec vérification de propriété.
   * * @param {number} id Identifiant de l'offre à supprimer.
   * @param {number} coachId Identifiant du coach demandeur.
   * @returns {Promise<Offer>} L'instance de l'offre supprimée.
   * @throws {Error} Si l'offre est introuvable ou si le coach n'en est pas le propriétaire.
   */
  async remove(id: number, coachId: number) {
    const offer = await this.offerRepository.findOne({ 
      where: { id, coach_id: coachId } 
    });

    if (!offer) {
      throw new Error("Offre non trouvée ou vous n'avez pas l'autorisation de la supprimer");
    }

    return await this.offerRepository.remove(offer);
  }

  /**
   * Décrémente le stock d'un produit physique après une vente.
   * * @description
   * Valide que l'article est bien un produit physique et que la quantité en stock 
   * est suffisante. Met à jour la base de données.
   * * @param {number} offerId Identifiant de l'offre/produit.
   * @param {number} quantity Quantité à déduire (par défaut 1).
   * @returns {Promise<Offer>} L'offre mise à jour avec le nouveau stock.
   * @throws {NotFoundException} Si le produit n'existe pas.
   * @throws {BadRequestException} Si l'item n'est pas un produit physique ou si le stock est insuffisant.
   */
  async decreaseStock(offerId: number, quantity: number = 1) {
    const offer = await this.offerRepository.findOne({ where: { id: offerId } });

    if (!offer) {
      throw new NotFoundException('Produit introuvable.');
    }

    if (offer.type_item !== 'produit_physique') {
      throw new BadRequestException('Seuls les produits physiques possedent un stock.');
    }

    if (offer.stock_quantite === null || offer.stock_quantite < quantity) {
      throw new BadRequestException(
        `Stock insuffisant. Il ne reste que ${offer.stock_quantite || 0} article(s).`,
      );
    }

    offer.stock_quantite -= quantity;
    await this.offerRepository.save(offer);

    return offer;
  }
}