import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class CreateContractDto {
  @ApiProperty({ 
    description: 'L\'identifiant unique du client (User) qui souscrit au contrat.', 
    example: 5,
    minimum: 1 
  })
  @IsInt({ message: 'L\'ID du client doit être un nombre entier.' })
  @IsNotEmpty()
  @Min(1, { message: 'L\'ID du client doit être un entier positif.' })
  client_id: number;

  @ApiProperty({ 
    description: 'L\'identifiant unique de l\'offre (Catalogue) choisie.', 
    example: 1,
    minimum: 1
  })
  @IsInt({ message: 'L\'ID de l\'offre doit être un nombre entier.' })
  @IsNotEmpty()
  @Min(1, { message: 'L\'ID de l\'offre doit être un entier positif.' })
  item_id: number;
}