import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller'; 

/**
 * Module de gestion des Utilisateurs.
 * @description
 * * Rôle principal :
 * - Enregistrer l'entité `User` auprès de TypeORM.
 * - Exporter `TypeOrmModule` pour que d'autres modules (comme AuthModule)
 * puissent injecter `Repository<User>` et interagir avec la base de données.
 * - Exposer les routes administratives (RBAC) via UsersController pour Swagger.
 */
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  
  /** * Ajout du contrôleur pour gérer les endpoints utilisateurs.
   * Nécessaire pour valider la tâche sur la suppression ADMIN.
   */
  controllers: [UsersController],
  
  providers: [UsersService], 

  /**
   * On exporte TypeOrmModule et UsersService pour que AuthModule puisse
   * utiliser le Repository<User> et le service de recherche.
   */
  exports: [TypeOrmModule, UsersService],
})
export class UsersModule {}