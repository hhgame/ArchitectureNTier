import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateClientDto {
  @ApiPropertyOptional({ 
    description: 'Blessures ou problèmes médicaux', 
    example: 'Douleur au genou droit, Asthme' 
  })
  @IsOptional()
  @IsString()
  pathologies?: string;

  @ApiPropertyOptional({ 
    description: 'Objectifs principaux du client', 
    example: 'Perte de poids, Prise de masse, Marathon' 
  })
  @IsOptional()
  @IsString()
  objectifs?: string;

  @ApiPropertyOptional({ 
    description: 'Niveau déclaré', 
    example: 'Débutant' 
  })
  @IsOptional()
  @IsString()
  niveau_sportif?: string;

  @ApiPropertyOptional({ 
    description: 'Adresse postale complète', 
    example: '12 Rue de la Fonderie, 68100 Mulhouse' 
  })
  @IsOptional()
  @IsString()
  adresse?: string;

  @ApiPropertyOptional({ 
    description: 'Numéro de téléphone', 
    example: '0612345678' 
  })
  @IsOptional()
  @IsString()
  telephone?: string;

  @ApiPropertyOptional({ description: 'Changement de salle' })
  @IsOptional()
  @IsNumber()
  salle_id?: number;

  @ApiPropertyOptional({ description: 'Réassignation à un nouveau coach' })
  @IsOptional()
  @IsNumber()
  coach_id?: number;
}