import { MaintenanceQueryDto } from './dto/maintenance-query.dto';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

const SELECT_WITH_RELATIONS = {
  id: true,
  convoyeurId: true,
  type: true,
  statut: true,
  datePlanifiee: true,
  dateReelle: true,
  description: true,
  pieceRemplacee: true,
  cout: true,
  technicien: true,
  arretId: true,
  createdAt: true,
  updatedAt: true,
  convoyeur: {
    select: { id: true, code: true, hall: true, axe: true },
  },
  arret: {
    select: { id: true, date: true, nature: true },
  },
};

@Injectable()
export class MaintenanceService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: MaintenanceQueryDto) {
    const { page = 1, pageSize = 25, ...filters } = query;
    const skip = (page - 1) * pageSize;
    const where: any = {};
    if (filters.convoyeurId !== undefined) {
      where.convoyeurId = filters.convoyeurId;
    }
    if (filters.type) {
      where.type = filters.type;
    }
    if (filters.statut) {
      where.statut = filters.statut;
    }
    if (filters.technicien) {
      where.technicien = { contains: filters.technicien, mode: 'insensitive' };
    }
    if (filters.dateFrom || filters.dateTo) {
      where.datePlanifiee = {};
      if (filters.dateFrom) {
        where.datePlanifiee.gte = new Date(filters.dateFrom);
      }
      if (filters.dateTo) {
        where.datePlanifiee.lte = new Date(filters.dateTo);
      }
    }
    const [data, total] = await Promise.all([
      this.prisma.maintenance.findMany({
        where,
        select: SELECT_WITH_RELATIONS,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
      this.prisma.maintenance.count({ where }),
    ]);
    return {
      data,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findOne(id: number) {
    const maintenance = await this.prisma.maintenance.findUnique({
      where: { id },
      select: SELECT_WITH_RELATIONS,
    });
    if (!maintenance) {
      throw new NotFoundException(`Maintenance #${id} introuvable`);
    }
    return maintenance;
  }

  async create(dto: CreateMaintenanceDto) {
    const convoyeur = await this.prisma.convoyeur.findUnique({
      where: { id: dto.convoyeurId },
    });
    if (!convoyeur) {
      throw new NotFoundException(`Convoyeur #${dto.convoyeurId} introuvable`);
    }
    return this.prisma.maintenance.create({
      data: {
        convoyeurId: dto.convoyeurId,
        type: dto.type,
        statut: dto.statut,
        datePlanifiee: dto.datePlanifiee,
        dateReelle: dto.dateReelle,
        description: dto.description,
        pieceRemplacee: dto.pieceRemplacee,
        cout: dto.cout,
        technicien: dto.technicien,
        arretId: dto.arretId,
      },
      select: SELECT_WITH_RELATIONS,
    });
  }

  async update(id: number, dto: UpdateMaintenanceDto) {
    const existing = await this.prisma.maintenance.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException(`Maintenance #${id} introuvable`);
    }
    if (dto.convoyeurId !== undefined) {
      const convoyeur = await this.prisma.convoyeur.findUnique({
        where: { id: dto.convoyeurId },
      });
      if (!convoyeur) {
        throw new NotFoundException(
          `Convoyeur #${dto.convoyeurId} introuvable`,
        );
      }
    }
    return this.prisma.maintenance.update({
      where: { id },
      data: {
        ...(dto.convoyeurId !== undefined && { convoyeurId: dto.convoyeurId }),
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.statut !== undefined && { statut: dto.statut }),
        ...(dto.datePlanifiee !== undefined && {
          datePlanifiee: dto.datePlanifiee,
        }),
        ...(dto.dateReelle !== undefined && { dateReelle: dto.dateReelle }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.pieceRemplacee !== undefined && {
          pieceRemplacee: dto.pieceRemplacee,
        }),
        ...(dto.cout !== undefined && { cout: dto.cout }),
        ...(dto.technicien !== undefined && { technicien: dto.technicien }),
        ...(dto.arretId !== undefined && { arretId: dto.arretId }),
      },
      select: SELECT_WITH_RELATIONS,
    });
  }

  async remove(id: number) {
    const existing = await this.prisma.maintenance.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException(`Maintenance #${id} introuvable`);
    }
    if (existing.statut !== 'ANNULEE' && existing.statut !== 'TERMINEE') {
      throw new BadRequestException(
        'Seules les maintenances ANNULEE ou TERMINEE peuvent être supprimées',
      );
    }
    return this.prisma.maintenance.delete({
      where: { id },
      select: SELECT_WITH_RELATIONS,
    });
  }
}
