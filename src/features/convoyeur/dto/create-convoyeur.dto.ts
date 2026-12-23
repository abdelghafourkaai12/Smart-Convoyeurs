import { ConvoyeurStatut } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDate,
} from 'class-validator';

export class CreateConvoyeurDto {
  @ApiProperty({ example: 'CV-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Hall A' })
  @IsString()
  @IsNotEmpty()
  hall: string;

  @ApiProperty({ example: 'Axe 1' })
  @IsString()
  @IsNotEmpty()
  axe: string;

  @ApiPropertyOptional({ example: 'Quai 3' })
  @IsString()
  @IsOptional()
  quai?: string;

  @ApiPropertyOptional({ example: 'Poste jour' })
  @IsString()
  @IsOptional()
  poste?: string;

  @ApiPropertyOptional({
    enum: ConvoyeurStatut,
    default: ConvoyeurStatut.ACTIF,
  })
  @IsEnum(ConvoyeurStatut)
  @IsOptional()
  statut?: ConvoyeurStatut;

  @ApiPropertyOptional({ example: '2024-01-15', type: Date })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  dateInstallation?: Date;
}
