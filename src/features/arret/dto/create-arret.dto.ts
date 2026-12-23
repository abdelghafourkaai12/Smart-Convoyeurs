import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  Min,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateArretDto {
  @ApiProperty({
    description: "Date de l'arrêt (YYYY-MM-DD)",
    example: '2026-03-15',
  })
  @IsDateString()
  date: string;

  @ApiProperty({
    description: 'Heure de début (ISO datetime)',
    example: '2026-03-15T08:30:00Z',
  })
  @IsDateString()
  heureDebut: string;

  @ApiProperty({
    description: 'Heure de fin (ISO datetime)',
    example: '2026-03-15T09:15:00Z',
  })
  @IsDateString()
  heureFin: string;

  @ApiProperty({ description: 'Durée en minutes', example: 45, minimum: 0 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  dureeMinutes: number;

  @ApiPropertyOptional({ description: 'ID du convoyeur concerné' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  convoyeurId?: number;

  @ApiPropertyOptional({ description: 'ID de la cause' })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  causeId?: number;

  @ApiPropertyOptional({
    description: "Nature de l'arrêt",
    example: 'Mécanique',
  })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  nature?: string;

  @ApiPropertyOptional({
    description: 'Nom du navire',
    example: 'MV Atlantic Star',
  })
  @IsString()
  @MaxLength(200)
  @IsOptional()
  navire?: string;

  @ApiPropertyOptional({ description: 'Qualité', example: 'A' })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  qualite?: string;

  @ApiPropertyOptional({ description: 'Quai', example: 'Q12' })
  @IsString()
  @MaxLength(50)
  @IsOptional()
  quai?: string;
}
