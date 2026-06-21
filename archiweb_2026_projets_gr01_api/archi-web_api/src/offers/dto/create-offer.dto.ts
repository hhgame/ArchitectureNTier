import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsEnum, IsOptional, IsBoolean } from 'class-validator';

export class CreateOfferDto {
  @ApiProperty({ example: 'Pack Marathon 2026' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Séances intensives pour coureurs.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ['pack_seance', 'abonnement', 'produit_physique', 'programme_digital'] })
  @IsEnum(['pack_seance', 'abonnement', 'produit_physique', 'programme_digital'])
  type_item: string;

  @ApiProperty({ example: 450.00 })
  @IsNumber()
  price: number;

  @ApiProperty({ example: 20.00 })
  @IsNumber()
  @IsOptional()
  taux_tva?: number;

  @ApiProperty({ example: 10 })
  @IsNumber()
  session_count: number;

  @ApiProperty({ example: 0, description: 'Durée en jours pour les abonnements' })
  @IsNumber()
  @IsOptional()
  duree_jours?: number;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}