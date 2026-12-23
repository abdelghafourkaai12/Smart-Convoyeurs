import { TypeMaintenance, StatutMaintenance } from '@prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsEnum, IsString } from 'class-validator';
import { PaginationQueryDto } from './pagination-query.dto';

export class MaintenanceQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsInt()
  @IsOptional()
  convoyeurId?: number;

  @ApiPropertyOptional({ enum: TypeMaintenance })
  @IsEnum(TypeMaintenance)
  @IsOptional()
  type?: TypeMaintenance;

  @ApiPropertyOptional({ enum: StatutMaintenance })
  @IsEnum(StatutMaintenance)
  @IsOptional()
  statut?: StatutMaintenance;

  @ApiPropertyOptional({ description: 'ISO date string' })
  @IsString()
  @IsOptional()
  dateFrom?: string;

  @ApiPropertyOptional({ description: 'ISO date string' })
  @IsString()
  @IsOptional()
  dateTo?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  technicien?: string;
}
