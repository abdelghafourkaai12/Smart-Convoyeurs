import { ArretQueryDto } from './dto/arret-query.dto';
import { CreateArretDto } from './dto/create-arret.dto';
import { UpdateArretDto } from './dto/update-arret.dto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

const ARRET_INCLUDE = {
  convoyeur: { select: { id: true, code: true, hall: true, axe: true } },
  cause: { select: { id: true, libelle: true, categorie: true } },
};

@Injectable()
export class ArretService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ArretQueryDto) {
    const { page = 1, pageSize = 25, orderBy: orderByField = 'date' } = query;
    const skip = (page - 1) * pageSize;
    const where: any = {};
    if (query.dateFrom || query.dateTo) {
      where.date = {};
      if (query.dateFrom) where.date.gte = new Date(query.dateFrom);
      if (query.dateTo) where.date.lte = new Date(query.dateTo);
    }
    if (query.convoyeurId !== undefined) {
      where.convoyeurId = query.convoyeurId;
    }
    if (query.causeId !== undefined) {
      where.causeId = query.causeId;
    }
    if (query.nature) {
      where.nature = { equals: query.nature, mode: 'insensitive' };
    }
    if (query.qualite) {
      where.qualite = { contains: query.qualite, mode: 'insensitive' };
    }
    if (query.quai) {
      where.quai = { equals: query.quai };
    }
    if (query.search) {
      where.navire = { contains: query.search, mode: 'insensitive' };
    }
    const orderBy = {
      [orderByField]: 'desc',
    };
    const [data, total] = await Promise.all([
      this.prisma.arret.findMany({
        where,
        include: ARRET_INCLUDE,
        orderBy,
        skip,
        take: pageSize,
      }),
      this.prisma.arret.count({ where }),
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
    const arret = await this.prisma.arret.findUnique({
      where: { id },
      include: ARRET_INCLUDE,
    });
    if (!arret) {
      throw new NotFoundException(`Arrêt #${id} introuvable`);
    }
    return arret;
  }

  async create(dto: CreateArretDto) {
    return this.prisma.arret.create({
      data: {
        date: new Date(dto.date),
        heureDebut: new Date(dto.heureDebut),
        heureFin: new Date(dto.heureFin),
        dureeMinutes: dto.dureeMinutes,
        convoyeurId: dto.convoyeurId,
        causeId: dto.causeId,
        nature: dto.nature,
        navire: dto.navire,
        qualite: dto.qualite,
        quai: dto.quai,
      },
      include: ARRET_INCLUDE,
    });
  }

  async update(id: number, dto: UpdateArretDto) {
    await this.findOne(id);
    const data: any = {};
    if (dto.date !== undefined) data.date = new Date(dto.date);
    if (dto.heureDebut !== undefined)
      data.heureDebut = new Date(dto.heureDebut);
    if (dto.heureFin !== undefined) data.heureFin = new Date(dto.heureFin);
    if (dto.dureeMinutes !== undefined) data.dureeMinutes = dto.dureeMinutes;
    if (dto.convoyeurId !== undefined) {
      data.convoyeur = dto.convoyeurId
        ? { connect: { id: dto.convoyeurId } }
        : { disconnect: true };
    }
    if (dto.causeId !== undefined) {
      data.cause = dto.causeId
        ? { connect: { id: dto.causeId } }
        : { disconnect: true };
    }
    if (dto.nature !== undefined) data.nature = dto.nature;
    if (dto.navire !== undefined) data.navire = dto.navire;
    if (dto.qualite !== undefined) data.qualite = dto.qualite;
    if (dto.quai !== undefined) data.quai = dto.quai;
    return this.prisma.arret.update({
      where: { id },
      data,
      include: ARRET_INCLUDE,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.arret.delete({
      where: { id },
      include: ARRET_INCLUDE,
    });
  }
}
