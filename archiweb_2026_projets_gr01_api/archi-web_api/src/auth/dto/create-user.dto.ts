import { IsEmail, IsNotEmpty, IsString, MinLength, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: 'Email de l\'utilisateur', example: 'nouveau.coach@uha.fr' })
  @IsEmail({}, { message: 'L\'email doit être valide' })
  email: string;

  @ApiProperty({ description: 'Mot de passe (min 6 caractères)', example: 'SuperSecret123', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'Le mot de passe doit faire au moins 6 caractères' })
  password: string;

  @ApiProperty({ example: 'Dupont', description: 'Nom de famille' })
  @IsString()
  @IsNotEmpty()
  nom: string;

  @ApiProperty({ example: 'Jean', description: 'Prénom' })
  @IsString()
  @IsNotEmpty()
  prenom: string;

  @ApiProperty({ example: 3, description: 'ID du rôle' })
  @IsNumber()
  role_id: number;

  @ApiPropertyOptional({ description: 'Ville' })
  @IsString()
  @IsOptional()
  ville?: string;

  @ApiPropertyOptional({ description: 'Code postal' })
  @IsString()
  @IsOptional()
  code_postal?: string;
}