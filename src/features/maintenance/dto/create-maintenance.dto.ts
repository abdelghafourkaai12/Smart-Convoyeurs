import { TypeMaintenance, StatutMaintenance } from '@prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  IsNumber,
} from 'class-validator';

export class CreateMaintenanceDto {
  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  convoyeurId: number;

  @ApiProperty({ enum: TypeMaintenance })
  @IsEnum(TypeMaintenance)
  type: TypeMaintenance;

  @ApiPropertyOptional({ enum: StatutMaintenance })
  @IsEnum(StatutMaintenance)
  @IsOptional()
  statut?: StatutMaintenance;

  @ApiPropertyOptional()
  @IsOptional()
  datePlanifiee?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  dateReelle?: Date;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(1000)
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(255)
  @IsOptional()
  pieceRemplacee?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  cout?: number;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(100)
  @IsOptional()
  technicien?: string;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  arretId?: number;
}
