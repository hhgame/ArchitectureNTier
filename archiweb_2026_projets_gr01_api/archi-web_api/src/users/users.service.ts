import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

/**
 * Service dédié à la gestion administrative des utilisateurs.
 * * @description
 * Ce service centralise les opérations CRUD sur les comptes utilisateurs. 
 * Il permet notamment aux administrateurs de piloter la base utilisateur, 
 * de gérer les profils et d'assurer la recherche géographique des coachs pour les prospects.
 */
@Injectable()
export class UsersService {
  /**
   * Constructeur du service UsersService.
   * * @param {Repository<User>} usersRepository Le dépôt TypeORM injecté pour l'entité User.
   */
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  /**
   * Récupère la liste de tous les utilisateurs inscrits.
   * * @description
   * Les résultats sont triés par date de création décroissante pour afficher 
   * les nouveaux inscrits en priorité.
   * * @returns {Promise<User[]>} Un tableau contenant tous les utilisateurs.
   */
  async findAll(): Promise<User[]> {
    return await this.usersRepository.find({
      order: { created_at: 'DESC' }
    });
  }

  /**
   * Récupère un utilisateur spécifique par son identifiant unique.
   * * @description
   * Extrait l'utilisateur de la base de données et prend le soin d'exclure 
   * le champ `password_hash` du résultat pour des raisons de sécurité évidentes.
   * * @param {number} id Identifiant unique de l'utilisateur.
   * @returns {Promise<Partial<User>>} L'objet utilisateur sans les données sensibles.
   * @throws {NotFoundException} Si aucun utilisateur n'est trouvé pour cet ID.
   */
  async findOne(id: number) {
    const user = await this.usersRepository.findOne({
      where: { id },
    });
  
    if (!user) throw new NotFoundException('Utilisateur introuvable');
  
    const { password_hash, ...result } = user;
    return result;
  }

  /**
   * Met à jour les informations d'un utilisateur existant.
   * * @description
   * Utilise la méthode `preload` de TypeORM pour fusionner les nouvelles données 
   * avec l'entité existante si celle-ci est trouvée.
   * * @param {number} id Identifiant de l'utilisateur à modifier.
   * @param {Partial<User>} updateData Objet contenant les champs à mettre à jour.
   * @returns {Promise<User>} L'utilisateur mis à jour.
   * @throws {NotFoundException} Si l'utilisateur n'existe pas en base.
   */
  async update(id: number, updateData: Partial<User>) {
    const user = await this.usersRepository.preload({
      id: id,
      ...updateData,
    });

    if (!user) {
      throw new NotFoundException(`L'utilisateur avec l'ID ${id} n'existe pas.`);
    }

    return await this.usersRepository.save(user);
  }

  /**
   * Supprime définitivement un utilisateur de la plateforme.
   * * @param {number} id Identifiant unique de l'utilisateur à supprimer.
   * @returns {Promise<{message: string}>} Un message de confirmation de suppression.
   * @throws {NotFoundException} Si aucune suppression n'a été effectuée (ID inexistant).
   */
  async remove(id: number) {
    const result = await this.usersRepository.delete(id);
    
    if (result.affected === 0) {
      throw new NotFoundException(`L'utilisateur avec l'ID ${id} n'a pas été trouvé.`);
    }
    
    return { message: `L'utilisateur ${id} a été supprimé avec succès.` };
  }

  /**
   * Recherche des coachs disponibles, optionnellement filtrés par localisation.
   * * @description
   * Filtre les utilisateurs ayant le rôle "COACH" (role_id = 2). 
   * La recherche par ville est insensible à la casse et permet des correspondances partielles.
   * Les données sensibles sont exclues au profit des informations publiques et de géolocalisation.
   * * @param {string} [ville] Nom ou partie du nom de la ville recherchée.
   * @returns {Promise<User[]>} Liste des coachs correspondants aux critères.
   */
  async searchCoaches(ville?: string): Promise<User[]> {
    const query = this.usersRepository.createQueryBuilder('user')
      .where('user.role_id = :roleId', { roleId: 2 });

    if (ville) {
      query.andWhere('user.ville LIKE :ville', { ville: `%${ville}%` });
    }

    query.select([
      'user.id', 
      'user.nom', 
      'user.prenom', 
      'user.ville', 
      'user.code_postal', 
      'user.latitude', 
      'user.longitude'
    ]);

    return await query.getMany();
  }
}