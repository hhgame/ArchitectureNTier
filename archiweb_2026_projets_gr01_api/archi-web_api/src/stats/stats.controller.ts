import { Controller, Get, UseGuards, Request, Param, ParseIntPipe } from '@nestjs/common';
import { StatsService } from './stats.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CoachStatsDto } from './dto/coach-stats.dto';
import { Roles } from 'src/auth/roles.decorator';
import { UserRole } from 'src/users/entities/user.entity';

@ApiTags('Dashboard & Statistiques')
@Controller('stats')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get()
  @ApiOperation({ summary: 'Récupérer les KPIs globaux du Coach (CA, Remplissage, Clients)' })
  @ApiResponse({ status: 200, description: 'Statistiques récupérées avec succès.', type: CoachStatsDto })
  getStats(@Request() req) {
    // req.user.id est injecté par le JwtStrategy
    return this.statsService.getCoachStats(req.user.id);
  }

  /**
   * Pour le Responsable / Admin qui inspecte un Coach spécifique
   */
  @Get('coach/:coachId')
  @Roles(UserRole.RESPONSABLE, UserRole.ADMIN) // Sécurité : Seule la direction a le droit d'appeler cette route
  @ApiOperation({ summary: 'Récupérer les KPIs d\'un Coach spécifique (Pour Responsable/Admin)' })
  @ApiParam({ name: 'coachId', description: 'ID du coach à analyser' })
  @ApiResponse({ status: 200, description: 'Statistiques du coach récupérées.', type: CoachStatsDto })
  getStatsForCoach(@Param('coachId', ParseIntPipe) coachId: number) {
    return this.statsService.getCoachStats(coachId);
  }
}