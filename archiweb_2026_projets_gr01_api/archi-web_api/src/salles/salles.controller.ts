import { Controller, Get, Post, Body, Param, Delete, Request, UseGuards, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SallesService } from './salles.service';
import { CreateSalleDto } from './dto/create-salle.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Salles de sport (Responsable)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('salles')
export class SallesController {
  constructor(private readonly sallesService: SallesService) {}

  @Post()
  @Roles(UserRole.RESPONSABLE, UserRole.ADMIN)
  @ApiOperation({ summary: 'Enregistrer une nouvelle structure (salle)' })
  create(@Request() req, @Body() createSalleDto: CreateSalleDto) {
    const targetResponsableId = createSalleDto.responsable_id || req.user.userId;
    
    return this.sallesService.create(targetResponsableId, createSalleDto);
  }

 @Post(':salleId/coachs/:coachId')
@Roles(UserRole.RESPONSABLE, UserRole.ADMIN)
addCoach(
  @Request() req, 
  @Param('salleId', ParseIntPipe) salleId: number, 
  @Param('coachId', ParseIntPipe) coachId: number
) {
  return this.sallesService.addCoachToSalle(salleId, coachId, req.user);
}

  @Delete(':salleId/coachs/:coachId')
  @Roles(UserRole.RESPONSABLE, UserRole.ADMIN)
  @ApiOperation({ summary: 'Retirer un coach de sa salle' })
  removeCoach(
    @Request() req, 
    @Param('salleId', ParseIntPipe) salleId: number, 
    @Param('coachId', ParseIntPipe) coachId: number
  ) {
    return this.sallesService.removeCoachFromSalle(salleId, coachId, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les salles du responsable connecté ou de tous le monde pour l\'admin' })
  @Roles(UserRole.RESPONSABLE, UserRole.ADMIN, UserRole.PROSPECT)
  findAll(@Request() req) {
    if (req.user.role_id === 1 || req.user.role_id === 4) {
      return this.sallesService.findAll();
    }
    return this.sallesService.findAllByResponsable(req.user.userId);
  }

  @Patch(':id')
  @Roles(UserRole.RESPONSABLE, UserRole.ADMIN) 
  @ApiOperation({ summary: 'Modifier une salle' })
  update(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updateSalleDto: CreateSalleDto,
    @Request() req // 👈 AJOUT : On récupère la requête pour avoir req.user
  ) {
    // On transmet req.user au service
    return this.sallesService.update(id, updateSalleDto, req.user);
  }

  @Get('equipe/coachs')
  @Roles(UserRole.RESPONSABLE)
  @ApiOperation({ 
    summary: 'Récupérer la liste unique des coachs de toutes les salles du responsable' 
  })
  findMyTeam(@Request() req) {
    return this.sallesService.findCoachesByResponsable(req.user.userId);
  }
}