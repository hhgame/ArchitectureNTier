import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsUrl, IsIn, IsInt } from 'class-validator';

export class CreateExerciceDto {
  @ApiProperty({ example: 'Pompes Diamant' })
  @IsString()
  nom: string;

  @ApiProperty({ example: 'Cible principalement les triceps et l’intérieur des pectoraux.' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ 
    enum: ['Cardio', 'Muscu', 'Stretching'], 
    description: 'Catégorie principale de l’exercice' 
  })
  @IsString()
  @IsIn(['Cardio', 'Muscu', 'Stretching'])
  categorie: string;

  @ApiProperty({ 
    example: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 
    description: 'Lien vers la vidéo de démonstration' 
  })
  @IsOptional()
  @IsUrl()
  mediaUrl?: string;

  @ApiProperty({ 
    example: 1, 
    description: 'ID du coach propriétaire de l’exercice',
    required: false 
  })
  @IsOptional()
  @IsInt()
  coachOwnerId?: number;

}