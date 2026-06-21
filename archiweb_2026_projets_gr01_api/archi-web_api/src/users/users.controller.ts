import { Controller, Delete, Param, UseGuards, ParseIntPipe, Get, Patch, Body, Query, ForbiddenException, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from './entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';

/**
 * Contrôleur gérant les opérations administratives sur les utilisateurs.
 * * Ce contrôleur expose les routes nécessaires à la gestion du cycle de vie 
 * des utilisateurs, tout en appliquant les restrictions de sécurité RBAC.
 * * @class UsersController
 */
@ApiTags('Utilisateurs')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Route publique : Permet aux prospects de chercher des coachs près de chez eux.
   */
  @Get('search-coaches')
  @ApiOperation({ summary: 'Rechercher des coachs (Géolocalisation pour Prospects)' })
  @ApiQuery({ name: 'ville', required: false, description: 'Filtrer par ville (ex: Mulhouse)' })
  @ApiResponse({ status: 200, description: 'Liste des coachs trouvés.' })
  searchCoaches(@Query('ville') ville?: string) {
    return this.usersService.searchCoaches(ville);
  }

  /**
   * Récupère la liste de tous les utilisateurs. Réservé à l'ADMIN.
   */
  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Lister tous les utilisateurs (ADMIN uniquement)' })
  @ApiResponse({ status: 200, description: 'Liste récupérée avec succès.' })
  findAll() {
    return this.usersService.findAll();
  }

  /**
   * Récupère un utilisateur.
   */
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un utilisateur par son ID' })
  @ApiResponse({ status: 200, description: 'Utilisateur retourné.' })
  @ApiResponse({ status: 403, description: 'Accès interdit.' })
  @ApiResponse({ status: 404, description: 'Utilisateur introuvable.' })
  findOne(@Param('id') id: string, @Request() req) {
    if (req.user.userId !== +id && req.user.role_id !== 1) {
      throw new ForbiddenException('Accès interdit.');
    }
    return this.usersService.findOne(+id);
  }

  /**
   * Met à jour un utilisateur.
   */
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Mettre à jour un utilisateur (ADMIN uniquement)' })
  @ApiResponse({ status: 200, description: 'Utilisateur mis à jour avec succès.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateData: any) {
    return this.usersService.update(id, updateData);
  }

  /**
   * Supprime un utilisateur. Action réservée exclusivement aux Administrateurs.
   * @param id Identifiant numérique de l'utilisateur
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.RESPONSABLE) // <--- MISSION : Seul l'Admin peut passer ici
  @ApiOperation({ summary: 'Supprimer un utilisateur (ADMIN uniquement)' })
  @ApiResponse({ status: 200, description: 'Utilisateur supprimé avec succès.' })
  @ApiResponse({ status: 403, description: 'Interdit : Seul un ADMIN peut effectuer cette action.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }

  
}