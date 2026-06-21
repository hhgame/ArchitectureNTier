import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Salle } from './entities/salle.entity';
import { CoachSalleAffiliation } from './entities/coach-salle-affiliation.entity';
import { CreateSalleDto } from './dto/create-salle.dto';

/**
 * Service gérant la logique métier des salles de sport et des affiliations.
 * * @description
 * Ce service permet de gérer le parc immobilier (salles) et les relations de travail 
 * entre les responsables de structures et les coachs (système de recrutement/affiliation).
 */
@Injectable()
export class SallesService {
  /**
   * Constructeur du service SallesService.
   * * @param {Repository<Salle>} salleRepo Dépôt TypeORM pour l'entité Salle.
   * @param {Repository<CoachSalleAffiliation>} affiliationRepo Dépôt pour la table de liaison des affiliations.
   */
  constructor(
    @InjectRepository(Salle) private salleRepo: Repository<Salle>,
    @InjectRepository(CoachSalleAffiliation) private affiliationRepo: Repository<CoachSalleAffiliation>,
  ) {}

  /**
   * Crée une nouvelle salle de sport rattachée à un responsable.
   * * @param {number} responsableId Identifiant du responsable de la salle.
   * @param {CreateSalleDto} createSalleDto Données de création (nom, adresse, etc.).
   * @returns {Promise<Salle>} La salle créée et sauvegardée.
   */
  async create(responsableId: number, createSalleDto: CreateSalleDto): Promise<Salle> {
    const { responsable_id, ...data } = createSalleDto;
    
    const salle = this.salleRepo.create({
      ...data,
      responsable_id: responsableId,
    });
    
    return this.salleRepo.save(salle);
  }

  /**
   * Liste toutes les salles sous la direction d'un responsable spécifique.
   * * @param {number} responsableId Identifiant du responsable.
   * @returns {Promise<Salle[]>} Tableau des salles avec les relations responsable et coachs incluses.
   */
  async findAllByResponsable(responsableId: number): Promise<Salle[]> {
    return this.salleRepo.find({ where: { responsable_id: responsableId }, relations: ['responsable', 'coaches']  });
  }

  /**
   * Affilie un coach à une salle (équivalent d'un recrutement ou partenariat).
   * * @description
   * Vérifie d'abord que l'utilisateur a le droit d'administrer la salle (Admin ou Responsable de la salle).
   * Vérifie ensuite que le coach n'est pas déjà affilié pour éviter les doublons.
   * * @param {number} salleId Identifiant de la salle cible.
   * @param {number} coachId Identifiant du coach à affilier.
   * @param {any} user Utilisateur effectuant l'action (extrait du JWT).
   * @returns {Promise<CoachSalleAffiliation>} L'entrée d'affiliation créée.
   * @throws {NotFoundException} Si la salle n'existe pas ou droits insuffisants.
   * @throws {ConflictException} Si le coach est déjà membre de l'équipe de cette salle.
   */
  async addCoachToSalle(salleId: number, coachId: number, user: any): Promise<CoachSalleAffiliation> {
    const whereCondition: any = { id: salleId };

    if (user.role_id !== 1) {
      whereCondition.responsable_id = user.userId;
    }

    const salle = await this.salleRepo.findOne({ where: whereCondition });
    
    if (!salle) {
      throw new NotFoundException('Salle introuvable ou vous n\'avez pas les droits sur cette structure.');
    }

    const existing = await this.affiliationRepo.findOne({ where: { salle_id: salleId, coach_id: coachId } });
    if (existing) throw new ConflictException('Ce coach est déjà affilié à cette salle.');

    const affiliation = this.affiliationRepo.create({ salle_id: salleId, coach_id: coachId });
    return this.affiliationRepo.save(affiliation);
  }

  /**
   * Retire un coach de l'équipe d'une salle spécifique.
   * * @description
   * Rompt le lien contractuel/numérique entre un coach et un établissement.
   * * @param {number} salleId Identifiant de la salle.
   * @param {number} coachId Identifiant du coach à retirer.
   * @param {any} user Utilisateur effectuant la requête (Admin ou Responsable).
   * @throws {NotFoundException} Si la salle ou l'affiliation est introuvable.
   */
  async removeCoachFromSalle(salleId: number, coachId: number, user: any): Promise<void> {
    const whereCondition: any = { id: salleId };

    if (user.role_id !== 1) {
      whereCondition.responsable_id = user.userId;
    }

    const salle = await this.salleRepo.findOne({ where: whereCondition });

    if (!salle) {
      throw new NotFoundException('Structure introuvable ou droits insuffisants.');
    }

    const affiliation = await this.affiliationRepo.findOne({ 
      where: { salle_id: salleId, coach_id: coachId } 
    });
    
    if (!affiliation) {
      throw new NotFoundException("Ce coach n'est pas membre du staff de cette salle.");
    }

    await this.affiliationRepo.remove(affiliation);
  }

  /** * Récupère l'intégralité des salles du système.
   * * @description Réservé exclusivement à l'usage des Administrateurs.
   * @returns {Promise<Salle[]>} Liste de toutes les salles avec leurs relations.
   */
  async findAll(): Promise<Salle[]> {
    return this.salleRepo.find({ relations: ['responsable', 'coaches'] }); 
  }

  /**
   * Met à jour les informations d'une salle.
   * * @description
   * Inclut une vérification stricte : seul l'Admin ou le Responsable assigné à 
   * la salle peut modifier ses informations.
   * * @param {number} id Identifiant de la salle à modifier.
   * @param {Partial<CreateSalleDto>} updateSalleDto Données partielles de mise à jour.
   * @param {any} user Utilisateur issu du token JWT.
   * @returns {Promise<Salle>} La salle mise à jour.
   * @throws {NotFoundException} Si la salle n'existe pas.
   * @throws {ForbiddenException} Si l'utilisateur n'est pas autorisé.
   */
  async update(id: number, updateSalleDto: Partial<CreateSalleDto>, user: any): Promise<Salle> {
    const salle = await this.salleRepo.findOne({ where: { id } });

    if (!salle) {
      throw new NotFoundException(`La salle #${id} n'existe pas.`);
    }

    if (user.role_id !== 1 && salle.responsable_id !== user.userId) {
      throw new ForbiddenException('Vous n\'avez pas l\'autorisation de modifier cette structure.');
    }

    Object.assign(salle, updateSalleDto);

    return this.salleRepo.save(salle);
  }

  /**
   * Récupère la liste unique des coachs travaillant pour un responsable donné.
   * * @description
   * Analyse toutes les salles gérées par le responsable et extrait une liste consolidée 
   * de coachs (sans doublons), en listant pour chaque coach les salles où il travaille.
   * * @param {number} responsableId ID du responsable.
   * @returns {Promise<any[]>} Tableau de coachs avec leurs informations et leurs salles respectives.
   */
  async findCoachesByResponsable(responsableId: number): Promise<any[]> {
    const salles = await this.salleRepo.find({
      where: { responsable_id: responsableId },
      relations: ['coaches'],
    });

    const coachMap = new Map<number, any>();

    salles.forEach(salle => {
      const { coaches, ...salleInfo } = salle;

      salle.coaches.forEach(coach => {
        if (!coachMap.has(coach.id)) {
          coachMap.set(coach.id, { ...coach, salles: [] });
        }
        
        coachMap.get(coach.id).salles.push(salleInfo);
      });
    });

    return Array.from(coachMap.values());
  }
}