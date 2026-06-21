import { ApiProperty } from '@nestjs/swagger';

export class CoachStatsDto {
  @ApiProperty({ example: 15430.50, description: 'Chiffre d\'Affaires total (HT)' })
  total_turnover: number;

  @ApiProperty({ example: 12, description: 'Nombre de clients ayant un contrat actif' })
  active_clients: number;

  @ApiProperty({ example: 85.5, description: 'Taux de remplissage global des séances (%)' })
  occupancy_rate: number;

  @ApiProperty({ example: 45, description: 'Nombre total de séances réalisées ou planifiées' })
  total_sessions: number;
}