import { IsString, IsNotEmpty, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSalleDto {
  @ApiProperty({ example: 'CrossFit Mulhouse' })
  @IsString()
  @IsNotEmpty()
  nom: string;

  @ApiPropertyOptional({ example: '15 Avenue Foch' })
  @IsString()
  @IsOptional()
  adresse?: string;

  @ApiPropertyOptional({ example: 'Mulhouse' })
  @IsString()
  @IsOptional()
  ville?: string;

  @ApiPropertyOptional({ example: '68100' })
  @IsString()
  @IsOptional()
  code_postal?: string;

  @ApiPropertyOptional({ example: 47.7508 })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiPropertyOptional({ example: 7.3358 })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  @IsOptional()
  responsable_id?: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}