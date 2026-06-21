import { Controller, Get, Post, Body, Param, Delete, Request, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiBody } from '@nestjs/swagger';
import { TagsService } from './tags.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

/**
 * Contrôleur exposant les routes de gestion des Tags CRM.
 * @description
 * Protégé par JWT et restreint aux utilisateurs ayant le rôle COACH.
 */
@ApiTags('CRM (Tags)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.COACH, UserRole.ADMIN)
@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouveau tag personnalisé' })
  @ApiResponse({ status: 201, description: 'Tag créé avec succès.' })
  create(@Request() req, @Body() createTagDto: CreateTagDto) {
    const targetCoachId = createTagDto.coach_id ? createTagDto.coach_id : req.user.userId;
    
    return this.tagsService.create(targetCoachId, createTagDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister tous les tags du coach connecté' })
  @ApiResponse({ status: 200, description: 'Liste des tags récupérée.' })
  findAll(@Request() req) {
    return this.tagsService.findAll(req.user.userId, req.user.role_id);
  }

  @Post(':tagId/client/:clientId')
  @ApiOperation({ summary: 'Assigner un tag à un client' })
  @ApiParam({ name: 'tagId', description: 'ID du tag' })
  @ApiParam({ name: 'clientId', description: 'ID du client à taguer' })
  @ApiResponse({ status: 201, description: 'Tag assigné au client.' })
  @ApiResponse({ status: 409, description: 'Le client a déjà ce tag.' })
  assignTag(
    @Request() req, 
    @Param('tagId', ParseIntPipe) tagId: number, 
    @Param('clientId', ParseIntPipe) clientId: number
  ) {
    return this.tagsService.assignToClient(tagId, clientId, req.user.userId, req.user.role_id);
  }

  @Delete(':tagId/client/:clientId')
  @ApiOperation({ summary: 'Retirer un tag d\'un client' })
  @ApiResponse({ status: 200, description: 'Tag retiré avec succès.' })
  removeTagFromClient(
    @Request() req,
    @Param('tagId', ParseIntPipe) tagId: number, 
    @Param('clientId', ParseIntPipe) clientId: number
  ) {
    return this.tagsService.removeFromClient(tagId, clientId, req.user.userId, req.user.role_id);
  }

  @Delete(':tagId')
  @ApiOperation({ summary: 'Supprimer définitivement un tag du catalogue' })
  @ApiResponse({ status: 200, description: 'Tag supprimé.' })
  remove(@Request() req, @Param('tagId', ParseIntPipe) tagId: number) {
    return this.tagsService.remove(tagId, req.user.userId, req.user.role_id);
  }
}