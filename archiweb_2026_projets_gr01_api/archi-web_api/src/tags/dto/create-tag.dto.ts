import { IsString, IsNotEmpty, IsOptional, MaxLength, Matches, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Objet de transfert de données (DTO) pour la création d'un Tag.
 */
export class CreateTagDto {
  @ApiProperty({ description: 'Le nom du tag', example: 'Objectif Hypertrophie' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  libelle: string;

  @ApiPropertyOptional({ description: 'Code couleur hexadécimal', example: '#ff5733' })
  @IsString()
  @IsOptional()
  @Matches(/^#([0-9A-F]{3}){1,2}$/i, { message: 'La couleur doit être un code hexadécimal valide (ex: #ff5733)' })
  couleur?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  coach_id?: number;
}