import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ 
    description: 'Email de connexion', 
    example: 'nouveau.coach@uha.fr' 
  })
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @ApiProperty({ 
    description: 'Mot de passe', 
    example: 'SuperSecret123' 
  })
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est obligatoire' })
  password: string;
}