import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exercice } from './entities/exercice.entity';
import { CreateExerciceDto } from './dto/create-exercice.dto';
import { UpdateExerciceDto } from './dto/update-exercice.dto';

/**
 * Service gérant la logique métier de la bibliothèque d'exercices.
 * * @description
 * Ce service permet aux coachs de gérer leur catalogue de mouvements (création, 
 * modification, suppression) afin de les utiliser ultérieurement dans les 
 * programmes d'entraînement des clients.
 */
@Injectable()
export class ExercicesService {
  /**
   * Constructeur du service ExercicesService.
   * * @param {Repository<Exercice>} repo Le dépôt TypeORM injecté pour l'entité Exercice.
   */
  constructor(
    @InjectRepository(Exercice)
    private readonly repo: Repository<Exercice>,
  ) {}

  /**
   * Crée et enregistre un nouvel exercice dans la base de données.
   * * @param {CreateExerciceDto} createDto Objet contenant les détails de l'exercice (nom, description, muscles ciblés, etc.).
   * @returns {Promise<Exercice>} L'exercice créé et sauvegardé.
   */
  async create(createDto: CreateExerciceDto) {
    const newExercice = this.repo.create(createDto);
    return await this.repo.save(newExercice);
  }

  /**
   * Récupère la liste de tous les exercices disponibles.
   * * @description
   * Inclut la relation avec le coach créateur pour permettre de filtrer ou d'afficher 
   * la provenance de l'exercice dans l'interface.
   * * @returns {Promise<Exercice[]>} Un tableau d'exercices.
   */
  async findAll() {
    return await this.repo.find({
      relations: ['coach']
    });
  }

  /**
   * Récupère un exercice spécifique par son identifiant.
   * * @param {number} id Identifiant unique de l'exercice.
   * @returns {Promise<Exercice>} L'objet exercice complet.
   * @throws {NotFoundException} Si aucun exercice ne correspond à l'identifiant fourni.
   */
  async findOne(id: number) {
    const exercice = await this.repo.findOne({ 
      where: { id },
      relations: ['coach'] 
    });
    if (!exercice) {
      throw new NotFoundException(`L'exercice avec l'ID ${id} n'existe pas.`);
    }
    return exercice;
  }

  /**
   * Met à jour les informations d'un exercice existant.
   * * @description
   * Utilise la méthode `merge` de TypeORM pour appliquer les modifications du DTO 
   * sur l'entité récupérée avant de persister les changements.
   * * @param {number} id Identifiant de l'exercice à modifier.
   * @param {UpdateExerciceDto} updateDto Objet contenant les champs à mettre à jour.
   * @returns {Promise<Exercice>} L'exercice mis à jour.
   */
  async update(id: number, updateDto: UpdateExerciceDto) {
    const exercice = await this.findOne(id);
    const updated = this.repo.merge(exercice, updateDto);
    return await this.repo.save(updated);
  }

  /**
   * Supprime un exercice de la bibliothèque.
   * * @description
   * Vérifie d'abord l'existence de l'exercice avant de procéder à sa suppression définitive.
   * * @param {number} id Identifiant de l'exercice à supprimer.
   * @returns {Promise<Exercice>} L'instance de l'exercice supprimé.
   */
  async remove(id: number) {
    const exercice = await this.findOne(id);
    return await this.repo.remove(exercice);
  }
}