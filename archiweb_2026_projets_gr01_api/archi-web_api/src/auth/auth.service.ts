import { Injectable, ConflictException, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt'; 

import { User, UserRole } from '../users/entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto'; 
import { Client } from '../clients/entities/client.entity';

/**
 * Service gérant la logique métier de l'authentification.
 * S'occupe de l'inscription, du hachage des mots de passe et de la génération des tokens JWT.
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  /**
   * Inscrit un nouvel utilisateur dans la base de données.
   * * Étapes du processus :
   * 1. Vérifie si l'email existe déjà (Renvoie une `ConflictException` si oui).
   * 2. Hache le mot de passe avec `bcrypt` (Salt round: 10).
   * 3. Détermine le Role ID (1=Admin, 2=Coach, 3=Client).
   * 4. Crée automatiquement un profil `Client` vide si le rôle est CLIENT (ID 3).
   * * @param createUserDto - Les données envoyées par le formulaire d'inscription.
   * @returns L'entité User créée (sans le mot de passe en clair).
   * @throws ConflictException Si l'email est déjà pris.
   */
  /**
   * Inscrit un nouvel utilisateur dans la base de données avec hiérarchie des rôles.
   */
  /**
   * Inscrit un nouvel utilisateur dans la base de données avec hiérarchie des rôles.
   */
  async register(createUserDto: CreateUserDto, authHeader?: string): Promise<User> {
    // 1. On récupère toutes les nouvelles propriétés du DTO
    const { email, password, nom, prenom, role_id, ville, code_postal } = createUserDto;

    // --- 2. IDENTIFIER LE CRÉATEUR (S'il est connecté) ---
    let creatorRoleId: number | null = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded: any = this.jwtService.verify(token); 
        creatorRoleId = decoded.role_id;
      } catch (err) {
        // Token invalide : traité comme visiteur public
      }
    }

    // --- 3. VÉRIFIER SI L'EMAIL EXISTE DÉJÀ ---
    const existingUser = await this.usersRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Cet email est déjà utilisé.');
    }

    // --- 4. 🛡️ BOUCLIER DE SÉCURITÉ (RBAC Hiérarchique) ---
    // On utilise role_id qui vient du front pour définir le rôle cible
    const assignedRoleId = Number(role_id);

    // Un Admin (1) ne peut être créé QUE par un Admin (1)
    if (assignedRoleId === 1 && creatorRoleId !== 1) {
      throw new ForbiddenException("Seul un Administrateur peut créer un compte Administrateur.");
    }
    // Un Responsable (5) ne peut être créé QUE par un Admin (1)
    if (assignedRoleId === 5 && creatorRoleId !== 1) {
      throw new ForbiddenException("Seul un Administrateur peut créer un Responsable de salle.");
    }
    // Un Coach (2) ne peut être créé QUE par un Admin (1) ou un Responsable (5)
    if (assignedRoleId === 2 && creatorRoleId !== 1 && creatorRoleId !== 5) {
      throw new ForbiddenException("Seul un Administrateur ou un Responsable peut créer un compte Coach.");
    }

    // --- 5. HASHAGE DU MOT DE PASSE ---
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // --- 6. CRÉATION DE L'UTILISATEUR AVEC TOUS LES CHAMPS ---
    const newUser = this.usersRepository.create({
      email,
      password_hash: passwordHash,
      nom,
      prenom,
      role_id: assignedRoleId,
      ville,       // Ajouté
      code_postal  // Ajouté
    });

    // --- 7. INITIALISATION DU PROFIL CLIENT (Si rôle 3) ---
    if (assignedRoleId === 3) {
      const newProfile = new Client();
      newUser.clientProfile = newProfile;
    }

    // --- 8. SAUVEGARDE FINALE ---
    try {
      const savedUser = await this.usersRepository.save(newUser);

      // Destructuration : on extrait password_hash et on groupe le reste dans 'userWithoutPassword'
      const { password_hash, ...userWithoutPassword } = savedUser;
      
      return userWithoutPassword as User;
        } catch (error) {
      console.error("Erreur save user:", error);
      throw new BadRequestException("Erreur lors de l'inscription : " + error.message);
    }
  }
  /**
   * Authentifie un utilisateur et génère un Token JWT.
   * * @param loginDto - L'email et le mot de passe fournis.
   * @returns Un objet contenant l'`access_token` JWT et les infos de base de l'utilisateur.
   * @throws UnauthorizedException Si l'email n'existe pas ou le mot de passe est faux.
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 1. Chercher l'utilisateur
    const user = await this.usersRepository.findOne({ 
        where: { email } 
    });

    // 2. Vérifier le mot de passe hashé
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect.');
    }

    // 3. Créer le Payload du Token (Ce qui est caché dans le token crypté)
    const payload = { 
        sub: user.id,      // Subject (ID standard JWT)
        email: user.email,
        role_id: user.role_id 
    };

    // 4. Retourner le token signé
    return {
      access_token: this.jwtService.sign(payload), 
      user: {
        id: user.id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role_id: user.role_id
      }
    };
  }
}