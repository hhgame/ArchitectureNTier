import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateRgpdDto {
  @ApiProperty({ 
    description: 'Le statut du consentement RGPD. True pour accepter, False pour révoquer.',
    example: true,
    required: true
  })
  @IsBoolean()
  @IsNotEmpty()
  consent: boolean;
}