import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ExercicesService } from './exercices.service';
import { CreateExerciceDto } from './dto/create-exercice.dto';
import { UpdateExerciceDto } from './dto/update-exercice.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';

@ApiTags('Exercices (Bibliothèque de mouvements)')
@Controller('exercices')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ExercicesController {
  constructor(private readonly exercicesService: ExercicesService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouvel exercice', description: 'Ajoute un exercice personnalisé à la bibliothèque.' })
  @ApiResponse({ status: 201, description: 'L\'exercice a été créé avec succès.' })
  create(@Body() createExerciceDto: CreateExerciceDto) {
    return this.exercicesService.create(createExerciceDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister tous les exercices', description: 'Récupère la liste complète des exercices disponibles dans la base de données.' })
  @ApiResponse({ status: 200, description: 'Liste des exercices récupérée avec succès.' })
  findAll() {
    return this.exercicesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtenir les détails d\'un exercice' })
  @ApiParam({ name: 'id', description: 'Identifiant de l\'exercice', type: 'string' })
  @ApiResponse({ status: 200, description: 'Détails de l\'exercice retournés avec succès.' })
  @ApiResponse({ status: 404, description: 'Exercice introuvable.' })
  findOne(@Param('id') id: string) {
    return this.exercicesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un exercice', description: 'Met à jour les informations d\'un exercice existant (nom, description, vidéo, etc.).' })
  @ApiParam({ name: 'id', description: 'Identifiant de l\'exercice à modifier', type: 'string' })
  @ApiResponse({ status: 200, description: 'L\'exercice a été mis à jour.' })
  update(@Param('id') id: string, @Body() updateExerciceDto: UpdateExerciceDto) {
    return this.exercicesService.update(+id, updateExerciceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un exercice', description: 'Supprime définitivement un exercice de la bibliothèque.' })
  @ApiParam({ name: 'id', description: 'Identifiant de l\'exercice à supprimer', type: 'string' })
  @ApiResponse({ status: 200, description: 'L\'exercice a été supprimé avec succès.' })
  remove(@Param('id') id: string) {
    return this.exercicesService.remove(+id);
  }
}