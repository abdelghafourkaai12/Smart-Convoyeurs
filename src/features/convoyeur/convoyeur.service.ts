import { ConvoyeurQueryDto } from './dto/convoyeur-query.dto';
import { CreateConvoyeurDto } from './dto/create-convoyeur.dto';
import { UpdateConvoyeurDto } from './dto/update-convoyeur.dto';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ConvoyeurService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ConvoyeurQueryDto) {
    const { page = 1, pageSize = 25, hall, axe, statut, search } = query;
    const skip = (page - 1) * pageSize;
    const where: any = {};
    if (search) {
      where.OR = [
        { code: { contains: search, mode: 'insensitive' } },
        { hall: { contains: search, mode: 'insensitive' } },
        { axe: { contains: search, mode: 'insensitive' } },
      ];
    } else {
      if (hall) {
        where.hall = { contains: hall, mode: 'insensitive' };
      }
      if (axe) {
        where.axe = { contains: axe, mode: 'insensitive' };
      }
    }
    if (statut) {
      where.statut = statut;
    }
    const [data, total] = await Promise.all([
      this.prisma.convoyeur.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { id: 'asc' },
        include: {
          _count: {
            select: { arrets: true, maintenances: true },
          },
        },
      }),
      this.prisma.convoyeur.count({ where }),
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
    const convoyeur = await this.prisma.convoyeur.findUnique({
      where: { id },
      include: {
        _count: {
          select: { arrets: true, maintenances: true },
        },
      },
    });
    if (!convoyeur) {
      throw new NotFoundException(`Convoyeur #${id} introuvable`);
    }
    return convoyeur;
  }

  async create(dto: CreateConvoyeurDto) {
    try {
      return await this.prisma.convoyeur.create({ data: dto });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const target: any = error.meta?.target;
        if (target?.includes('hall') && target?.includes('axe')) {
          throw new BadRequestException(
            'Un convoyeur existe déjà pour cette combinaison hall + axe',
          );
        }
        throw new BadRequestException('Le code du convoyeur existe déjà');
      }
      throw error;
    }
  }

  async update(id: number, dto: UpdateConvoyeurDto) {
    await this.findOne(id);
    try {
      return await this.prisma.convoyeur.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const target: any = error.meta?.target;
        if (target?.includes('hall') && target?.includes('axe')) {
          throw new BadRequestException(
            'Un convoyeur existe déjà pour cette combinaison hall + axe',
          );
        }
        throw new BadRequestException('Le code du convoyeur existe déjà');
      }
      throw error;
    }
  }

  async remove(id: number) {
    const convoyeur = await this.prisma.convoyeur.findUnique({
      where: { id },
      include: { _count: { select: { arrets: true } } },
    });
    if (!convoyeur) {
      throw new NotFoundException(`Convoyeur #${id} introuvable`);
    }
    if (convoyeur._count.arrets > 0) {
      throw new BadRequestException(
        `Impossible de supprimer le convoyeur #${id} : ${convoyeur._count.arrets} arrêt(s) associé(s)`,
      );
    }
    return this.prisma.convoyeur.delete({ where: { id } });
  }
}
