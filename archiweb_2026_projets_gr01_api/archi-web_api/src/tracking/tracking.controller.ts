import { Controller, Post, Body, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TrackingService } from './tracking.service';
import { SyncTrackingDto } from './dto/sync-tracking.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';

@ApiTags('Tracking')
@Controller('tracking')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  @Post('sync')
  @ApiOperation({ summary: 'Simule la synchronisation de données Garmin/Strava' })
  @ApiResponse({ status: 201, description: 'Données synchronisées et stockées avec succès.' })
  @ApiResponse({ status: 400, description: 'Format de données invalide.' })
  sync(@Body() syncDto: SyncTrackingDto) {
    return this.trackingService.syncPerformance(syncDto);
  }

  @Get('stats/:clientId')
  @ApiOperation({ summary: 'Récupère les statistiques agrégées pour le dashboard' })
  async getStats(@Param('clientId') clientId: string) {
    return await this.trackingService.getStats(+clientId);
  }

}