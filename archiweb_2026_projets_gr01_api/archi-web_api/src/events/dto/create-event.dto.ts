import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { EventType } from '../entities/event.entity';

export class CreateEventDto {
  @ApiProperty({
    description: 'Titre de la seance',
    example: 'Cours de Yoga Debutant',
  })
  @IsString()
  @IsNotEmpty()
  titre: string;

  @ApiPropertyOptional({
    description: 'Details supplementaires de la seance',
    example: "Pensez a amener votre tapis et une bouteille d'eau",
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Date et heure de debut',
    example: '2026-06-15T09:00:00.000Z',
  })
  @IsDateString()
  start_time: string;

  @ApiProperty({
    description: 'Date et heure de fin',
    example: '2026-06-15T10:30:00.000Z',
  })
  @IsDateString()
  end_time: string;

  @ApiPropertyOptional({
    description: 'Type de seance',
    enum: EventType,
    example: EventType.SEANCE_COLLECTIVE,
  })
  @IsEnum(EventType)
  @IsOptional()
  type_event?: EventType;

  @ApiPropertyOptional({
    description: 'Capacite maximale de la seance',
    example: 10,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  max_participants?: number;

  @ApiPropertyOptional({
    description: 'Lieu de la seance',
    example: 'Salle A',
  })
  @IsString()
  @IsOptional()
  lieu?: string;

  @ApiPropertyOptional({
    description: 'Coach assigne',
    example: 2,
  })
  @IsNumber()
  @IsOptional()
  coach_id?: number;

  @ApiPropertyOptional({
    description: 'Salle rattachee a la seance',
    example: 1,
  })
  @IsNumber()
  @IsOptional()
  salle_id?: number;
}
