import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, IsOptional, IsInt, MaxLength, IsIn } from 'class-validator';
import { PaginationQueryDto } from './pagination-query.dto';

const ALLOWED_ORDER_BY = ['date', 'dureeMinutes', 'heureDebut'];

export class ArretQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Date de début (inclus), format YYYY-MM-DD',
  })
  @IsString()
  @IsOptional()
  dateFrom?: string;

  @ApiPropertyOptional({
    description: 'Date de fin (inclus), format YYYY-MM-DD',
  })
  @IsString()
  @IsOptional()
  dateTo?: string;

  @ApiPropertyOptional({ description: 'ID du convoyeur' })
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
    description: "Nature de l'arrêt (correspondance exacte)",
  })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  nature?: string;

  @ApiPropertyOptional({ description: 'Qualité (recherche partielle)' })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  qualite?: string;

  @ApiPropertyOptional({ description: 'Quai (correspondance exacte)' })
  @IsString()
  @MaxLength(50)
  @IsOptional()
  quai?: string;

  @ApiPropertyOptional({ description: 'Recherche dans le nom du navire' })
  @IsString()
  @MaxLength(150)
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    default: 'date',
    enum: ALLOWED_ORDER_BY,
  })
  @IsIn(ALLOWED_ORDER_BY)
  @IsOptional()
  orderBy? = 'date';
}
