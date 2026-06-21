import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';
import { ClientTag } from './entities/client-tag.entity';
import { CreateTagDto } from './dto/create-tag.dto';

/**
 * Service gérant la logique métier des Tags CRM.
 * * @description
 * Ce service permet la segmentation des clients par les coachs. Il gère la création 
 * de labels personnalisés et leur assignation aux profils clients, tout en assurant 
 * une isolation des données par coach (un coach ne peut pas modifier les tags d'un autre).
 */
@Injectable()
export class TagsService {
  /**
   * Constructeur du service TagsService.
   * * @param {Repository<Tag>} tagRepo Dépôt TypeORM pour l'entité Tag.
   * @param {Repository<ClientTag>} clientTagRepo Dépôt pour la table de liaison ClientTag.
   */
  constructor(
    @InjectRepository(Tag) private tagRepo: Repository<Tag>,
    @InjectRepository(ClientTag) private clientTagRepo: Repository<ClientTag>,
  ) {}

  /**
   * Crée un nouveau tag pour un coach spécifique.
   * * @param {number} coachId Identifiant du coach créateur.
   * @param {CreateTagDto} createTagDto Données de définition du tag (nom, couleur, etc.).
   * @returns {Promise<Tag>} Le tag créé et sauvegardé.
   */
  async create(coachId: number, createTagDto: CreateTagDto): Promise<Tag> {
    const tag = this.tagRepo.create({
      ...createTagDto,
      coach_id: coachId,
    });
    return this.tagRepo.save(tag);
  }

  /**
   * Récupère tous les tags créés par un coach donné.
   * * @param {number} coachId Identifiant du coach.
   * @returns {Promise<Tag[]>} Liste des tags appartenant au coach.
   */
  async findAllByCoach(coachId: number): Promise<Tag[]> {
    return this.tagRepo.find({ where: { coach_id: coachId } });
  }

  /**
   * Assigne un tag existant à un client.
   * * @description
   * Vérifie d'abord la propriété du tag (sauf pour l'Admin) et s'assure 
   * que le client n'est pas déjà porteur de ce tag pour éviter les doublons.
   * * @param {number} tagId Identifiant du tag.
   * @param {number} clientId Identifiant du client à taguer.
   * @param {number} userId Identifiant de l'utilisateur effectuant l'action.
   * @param {number} roleId Rôle de l'utilisateur.
   * @returns {Promise<ClientTag>} Le lien d'assignation créé.
   * @throws {NotFoundException} Si le tag n'existe pas ou n'appartient pas au coach.
   * @throws {ConflictException} Si l'assignation existe déjà.
   */
  async assignToClient(tagId: number, clientId: number, userId: number, roleId: number): Promise<ClientTag> {
    const whereCondition: any = { id: tagId };
    
    if (roleId !== 1) { 
      whereCondition.coach_id = userId;
    }

    const tag = await this.tagRepo.findOne({ where: whereCondition });
    if (!tag) throw new NotFoundException('Tag introuvable ou non autorisé.');

    const existing = await this.clientTagRepo.findOne({ where: { tag_id: tagId, client_id: clientId } });
    if (existing) throw new ConflictException('Ce client possède déjà ce tag.');

    const newLink = this.clientTagRepo.create({ tag_id: tagId, client_id: clientId });
    return this.clientTagRepo.save(newLink);
  }

  /**
   * Retire un tag d'un profil client.
   * * @param {number} tagId Identifiant du tag.
   * @param {number} clientId Identifiant du client.
   * @param {number} userId Identifiant de l'utilisateur.
   * @param {number} roleId Rôle de l'utilisateur.
   * @throws {NotFoundException} Si le tag ou le lien d'assignation est introuvable.
   */
  async removeFromClient(tagId: number, clientId: number, userId: number, roleId: number): Promise<void> {
    const whereCondition: any = { id: tagId };
    
    if (roleId !== 1) {
      whereCondition.coach_id = userId;
    }

    const tag = await this.tagRepo.findOne({ where: whereCondition });
    if (!tag) throw new NotFoundException('Action non autorisée sur ce tag.');

    const link = await this.clientTagRepo.findOne({ where: { tag_id: tagId, client_id: clientId } });
    if (!link) throw new NotFoundException('Le client ne possède pas ce tag.');
    
    await this.clientTagRepo.remove(link);
  }

  /**
   * Supprime définitivement un tag du système.
   * * @description
   * La suppression du tag entraîne automatiquement le retrait de ce tag 
   * chez tous les clients l'ayant (via les contraintes de clé étrangère).
   * * @param {number} tagId Identifiant du tag à supprimer.
   * @param {number} userId Identifiant de l'utilisateur.
   * @param {number} roleId Rôle de l'utilisateur.
   * @throws {NotFoundException} Si le tag est introuvable ou droits insuffisants.
   */
  async remove(tagId: number, userId: number, roleId: number): Promise<void> {
    const whereCondition: any = { id: tagId };
    
    if (roleId !== 1) {
      whereCondition.coach_id = userId;
    }

    const tag = await this.tagRepo.findOne({ where: whereCondition });
    if (!tag) throw new NotFoundException('Tag introuvable ou non autorisé.');
    
    await this.tagRepo.remove(tag);
  }

  /**
   * Récupère la liste des tags avec leurs clients associés.
   * * @description
   * Filtre les tags par propriétaire (sauf Admin). Récupère les relations 
   * en profondeur et reformate dynamiquement l'objet pour transformer 
   * la table de liaison en un tableau simple de clients exploitable par le Front-end.
   * * @param {number} userId Identifiant de l'utilisateur.
   * @param {number} roleId Rôle de l'utilisateur.
   * @returns {Promise<any[]>} Liste des tags enrichis des profils clients.
   */
  async findAll(userId: number, roleId: number): Promise<Tag[]> {
    const whereCondition: any = {};
    
    if (roleId !== 1) { 
      whereCondition.coach_id = userId;
    }

    const tags = await this.tagRepo.find({
      where: whereCondition,
      relations: ['coach', 'client_tags', 'client_tags.client'], 
      order: { id: 'DESC' }
    });

    return tags.map(tag => ({
      ...tag,
      clients: tag.client_tags ? tag.client_tags.map(ct => ct.client) : []
    }));
  }
}