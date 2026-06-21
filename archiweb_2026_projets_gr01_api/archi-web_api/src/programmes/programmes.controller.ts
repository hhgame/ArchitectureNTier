import { Controller, Get, Post, Body, Param, Delete, Request, UseGuards, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProgrammesService } from './programmes.service';
import { CreateProgrammeDto } from './dto/create-programme.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { UpdateProgrammeDto } from './dto/update-programme.dto';

@ApiTags('Programmes d\'entraînement')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('programmes')
export class ProgrammesController {
  constructor(private readonly programmesService: ProgrammesService) {}

  @Post()
  @Roles(UserRole.COACH, UserRole.ADMIN)
  @ApiOperation({ summary: 'Créer un programme complet avec ses exercices' })
  @ApiResponse({ status: 201, description: 'Programme créé avec succès.' })
  create(@Request() req, @Body() createProgrammeDto: CreateProgrammeDto) {
    return this.programmesService.create(req.user.userId, createProgrammeDto);
  }

 @Get()
  @Roles(UserRole.COACH, UserRole.ADMIN, UserRole.CLIENT)
  @ApiOperation({ summary: 'Lister les programmes accessibles selon le role connecte' })
  findAll(@Request() req) {
    return this.programmesService.findAll(req.user.userId, req.user.role_id);
  }

  @Get(':id')
  @Roles(UserRole.COACH, UserRole.CLIENT, UserRole.ADMIN)
  @ApiOperation({ summary: 'Voir le détail d\'un programme' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.programmesService.findOne(id);
  }

  @Delete(':id')
  @Roles(UserRole.COACH, UserRole.ADMIN)
  @ApiOperation({ summary: 'Supprimer un programme' })
  remove(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.programmesService.remove(id, req.user.userId, req.user.role_id);
  }

  @Patch(':id')
  @Roles(UserRole.COACH, UserRole.ADMIN)
  @ApiOperation({ summary: 'Mise à jour partielle d\'un programme' })
  update(@Param('id') id: string, @Body() updateDto: UpdateProgrammeDto) {
    return this.programmesService.update(+id, updateDto);
}
}
