import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChatDto {
  @ApiProperty({
    example: "Chno akter cause d'arrêt?",
    description: "Message de l'utilisateur pour Convoyeur AI",
  })
  @IsString()
  @MinLength(1)
  message: string;
}
