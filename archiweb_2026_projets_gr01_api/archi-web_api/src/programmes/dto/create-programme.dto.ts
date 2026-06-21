import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsArray, ValidateNested, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class ExerciceConsigneDto {
  @ApiProperty({ example: 14, description: 'ID de l\'exercice' })
  @IsInt()
  @IsNotEmpty()
  exercice_id: number;

  @ApiProperty({ example: 1, description: 'Position dans la séance' })
  @IsInt()
  @IsNotEmpty()
  ordre: number;

  @ApiPropertyOptional({ example: 4 })
  @IsInt()
  @IsOptional()
  series?: number;

  @ApiPropertyOptional({ example: '10-12' })
  @IsString()
  @IsOptional()
  reps?: string;
}

export class CreateProgrammeDto {
  @ApiProperty({ example: 'Hypertrophie 4 Jours' })
  @IsString()
  @IsNotEmpty()
  titre: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  is_public?: boolean;

  @ApiProperty({ type: [ExerciceConsigneDto], description: 'Liste des exercices avec leurs consignes' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExerciceConsigneDto)
  exercices: ExerciceConsigneDto[];
}