import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateChatDto {
  @ApiProperty({ example: 'Salut coach, j’ai une question sur ma séance !' })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiProperty({ example: 1, description: 'ID du destinataire' })
  @IsNotEmpty()
  @IsNumber()
  receiverId: number;
}