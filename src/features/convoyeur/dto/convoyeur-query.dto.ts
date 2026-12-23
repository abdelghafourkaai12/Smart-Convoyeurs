import { ConvoyeurStatut } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { PaginationQueryDto } from './pagination-query.dto';

export class ConvoyeurQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Filtrer par hall (contient)' })
  @IsString()
  @IsOptional()
  hall?: string;

  @ApiPropertyOptional({ description: 'Filtrer par axe (contient)' })
  @IsString()
  @IsOptional()
  axe?: string;

  @ApiPropertyOptional({
    enum: ConvoyeurStatut,
    description: 'Filtrer par statut',
  })
  @IsEnum(ConvoyeurStatut)
  @IsOptional()
  statut?: ConvoyeurStatut;

  @ApiPropertyOptional({ description: 'Recherche libre sur code, hall, axe' })
  @IsString()
  @IsOptional()
  search?: string;
}
