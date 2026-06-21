import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Programme } from './entities/programme.entity';
import { ProgrammeExercice } from './entities/programme-exercice.entity';
import { CreateProgrammeDto } from './dto/create-programme.dto';
import { UpdateProgrammeDto } from './dto/update-programme.dto';
import { Client } from '../clients/entities/client.entity';

/**
 * Service gérant la logique métier des programmes d'entraînement.
 * * @description
 * Ce service permet la création de programmes complexes incluant une liste d'exercices paramétrés.
 * Il gère également un système de visibilité fine (Public, Coach, Client) basé sur les rôles.
 */
@Injectable()
export class ProgrammesService {
  /** Identifiant du rôle Administrateur */
  private readonly ADMIN_ROLE_ID = 1;
  /** Identifiant du rôle Coach */
  private readonly COACH_ROLE_ID = 2;
  /** Identifiant du rôle Client */
  private readonly CLIENT_ROLE_ID = 3;

  /**
   * Constructeur du service ProgrammesService.
   * * @param {Repository<Programme>} programmeRepo Dépôt pour l'entité parente Programme.
   * @param {Repository<ProgrammeExercice>} peRepo Dépôt pour la table de liaison ProgrammeExercice.
   * @param {Repository<Client>} clientRepo Dépôt pour l'entité Client (utilisé pour le filtrage).
   */
  constructor(
    @InjectRepository(Programme) private programmeRepo: Repository<Programme>,
    @InjectRepository(ProgrammeExercice) private peRepo: Repository<ProgrammeExercice>,
    @InjectRepository(Client) private clientRepo: Repository<Client>,
  ) {}

  /**
   * Crée un programme complet avec ses exercices associés.
   * * @description
   * Procède en deux étapes : 
   * 1. Sauvegarde de l'en-tête du programme.
   * 2. Création et association massive des exercices (ordre, séries, répétitions) via la table de liaison.
   * * @param {number} coachId Identifiant du coach créateur.
   * @param {CreateProgrammeDto} createDto Données de structure du programme et liste des exercices.
   * @returns {Promise<Programme>} Le programme créé incluant ses relations.
   */
  async create(coachId: number, createDto: CreateProgrammeDto): Promise<Programme> {
    const programme = this.programmeRepo.create({
      titre: createDto.titre,
      description: createDto.description,
      is_public: createDto.is_public ?? false,
      coach_id: coachId,
    });
    
    const savedProgramme = await this.programmeRepo.save(programme);

    if (createDto.exercices && createDto.exercices.length > 0) {
      const exercicesToSave = createDto.exercices.map(ex => {
        return this.peRepo.create({
          programme_id: savedProgramme.id,
          exercice_id: ex.exercice_id,
          ordre: ex.ordre,
          series: ex.series,
          reps: ex.reps,
        });
      });
      await this.peRepo.save(exercicesToSave);
    }

    return this.findOne(savedProgramme.id);
  }

  /**
   * Récupère la liste des programmes selon les droits de l'utilisateur.
   * * @description
   * - ADMIN : Accès à l'intégralité des programmes.
   * - COACH : Accès uniquement aux programmes qu'il a créés.
   * - CLIENT : Accès aux programmes de son coach référent ET aux programmes publics.
   * * @param {number} userId Identifiant de l'utilisateur demandeur.
   * @param {number} roleId Identifiant du rôle de l'utilisateur.
   * @returns {Promise<Programme[]>} Liste filtrée des programmes.
   */
  async findAll(userId: number, roleId: number): Promise<Programme[]> {
    const query = this.programmeRepo
      .createQueryBuilder('programme')
      .leftJoinAndSelect('programme.programme_exercices', 'programmeExercice')
      .leftJoinAndSelect('programmeExercice.exercice', 'exercice')
      .orderBy('programme.id', 'DESC');

    if (roleId === this.ADMIN_ROLE_ID) {
      return query.getMany();
    }

    if (roleId === this.COACH_ROLE_ID) {
      return query.where('programme.coach_id = :userId', { userId }).getMany();
    }

    if (roleId === this.CLIENT_ROLE_ID) {
      const client = await this.clientRepo.findOne({
        where: { user_id: userId },
        select: ['user_id', 'coach_id'],
      });

      if (client?.coach_id) {
        return query
          .where('programme.coach_id = :coachId', { coachId: client.coach_id })
          .orWhere('programme.is_public = :isPublic', { isPublic: true })
          .getMany();
      }

      return query.where('programme.is_public = :isPublic', { isPublic: true }).getMany();
    }

    return [];
  }

  /**
   * Récupère un programme spécifique par son identifiant.
   * * @param {number} id Identifiant unique du programme.
   * @returns {Promise<Programme>} Le programme avec le détail de ses exercices.
   * @throws {NotFoundException} Si le programme n'existe pas.
   */
  async findOne(id: number): Promise<Programme> {
    const prog = await this.programmeRepo.findOne({
      where: { id },
      relations: ['programme_exercices', 'programme_exercices.exercice']
    });
    if (!prog) throw new NotFoundException('Programme introuvable');
    return prog;
  }

  /**
   * Supprime un programme et ses dépendances.
   * * @description
   * Vérifie la propriété du programme si l'utilisateur n'est pas Admin.
   * Supprime manuellement les relations ProgrammeExercice avant de supprimer le programme parent.
   * * @param {number} id Identifiant du programme à supprimer.
   * @param {number} userId Identifiant de l'utilisateur.
   * @param {number} roleId Rôle de l'utilisateur.
   * @throws {NotFoundException} Si le programme est introuvable ou l'accès non autorisé.
   */
  async remove(id: number, userId: number, roleId: number): Promise<void> {
    const whereCondition: any = { id };
    
    if (roleId !== this.ADMIN_ROLE_ID) {
      whereCondition.coach_id = userId;
    }

    const prog = await this.programmeRepo.findOne({ where: whereCondition });
    if (!prog) throw new NotFoundException('Programme introuvable ou non autorisé');
    
    await this.peRepo.delete({ programme_id: id });
    await this.programmeRepo.remove(prog);
  }

  /**
   * Met à jour les informations d'en-tête d'un programme.
   * * @param {number} id Identifiant du programme.
   * @param {UpdateProgrammeDto} updateDto Données partielles à modifier.
   * @returns {Promise<Programme>} Le programme mis à jour.
   * @throws {NotFoundException} Si le programme est introuvable.
   */
  async update(id: number, updateDto: UpdateProgrammeDto): Promise<Programme> {
    const programme = await this.programmeRepo.preload({
      id: id,
      ...updateDto,
    });
    if (!programme) throw new NotFoundException(`Programme #${id} introuvable`);
    return this.programmeRepo.save(programme);
  }
}