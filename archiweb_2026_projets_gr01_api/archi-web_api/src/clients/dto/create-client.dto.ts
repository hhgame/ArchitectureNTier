import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';
import { ClientLevel } from '../entities/client.entity';


export class CreateClientDto {
  @ApiProperty({ 
    description: 'Email unique du client', 
    example: 'client.pro@gmail.com' 
  })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Prénom', example: 'Sophie' })
  @IsNotEmpty()
  prenom: string;

  @ApiProperty({ description: 'Nom', example: 'Martin' })
  @IsNotEmpty()
  nom: string;

  @ApiProperty({ example: '06 11 22 33 44' })
  @IsOptional()
  telephone: string;

  @ApiProperty()
  @IsOptional()
  adresse: string;

  @ApiPropertyOptional({ enum: ClientLevel })
  @IsOptional()
  @IsEnum(ClientLevel)
  niveau_sportif: ClientLevel;

  @ApiProperty()
  @IsOptional()
  objectifs: string;

  @ApiProperty()
  @IsOptional()
  pathologies: string;

  @ApiPropertyOptional({ example: 1, description: 'ID de la salle (pour le Responsable)' })
  @IsOptional()
  @IsNumber()
  salle_id?: number;

  @ApiPropertyOptional({ example: 2, description: 'ID du coach (Affectation immédiate)' })
  @IsOptional()
  @IsNumber()
  coach_id?: number;

  @ApiPropertyOptional({ description: 'Mot de passe défini par l\'utilisateur. Si vide, un mot de passe est généré.' })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  password?: string;

  @ApiPropertyOptional({ description: 'Role ID (4 pour Prospect, 3 pour Client)', example: 4 })
  @IsOptional()
  @IsNumber()
  role_id?: number;

  @ApiPropertyOptional({ description: 'Consentement RGPD', example: true })
  @IsOptional()
  @IsBoolean()
  rgpd_consent?: boolean;
}