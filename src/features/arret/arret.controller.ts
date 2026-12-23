import { ArretQueryDto } from './dto/arret-query.dto';
import { CreateArretDto } from './dto/create-arret.dto';
import { UpdateArretDto } from './dto/update-arret.dto';
import {
  Controller,
  Get,
  Query,
  Param,
  ParseIntPipe,
  Post,
  Body,
  Patch,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { ArretService } from './arret.service';

@ApiTags('Arrêts')
@Controller('arrets')
export class ArretController {
  constructor(private readonly arretService: ArretService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Liste paginée des arrêts avec filtres' })
  @ApiResponse({ status: 200, description: 'Liste des arrêts retournée' })
  findAll(@Query() query: ArretQueryDto) {
    return this.arretService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: "Détail d'un arrêt" })
  @ApiParam({ name: 'id', description: "ID de l'arrêt" })
  @ApiResponse({ status: 200, description: 'Arrêt trouvé' })
  @ApiResponse({ status: 404, description: 'Arrêt introuvable' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.arretService.findOne(id);
  }

  @ApiBearerAuth()
  @Post()
  @Roles(Role.ADMIN, Role.INGENIEUR)
  @ApiOperation({ summary: 'Créer un arrêt' })
  @ApiResponse({ status: 201, description: 'Arrêt créé' })
  create(@Body() dto: CreateArretDto) {
    return this.arretService.create(dto);
  }

  @ApiBearerAuth()
  @Patch(':id')
  @Roles(Role.ADMIN, Role.INGENIEUR)
  @ApiOperation({ summary: 'Modifier un arrêt' })
  @ApiParam({ name: 'id', description: "ID de l'arrêt" })
  @ApiResponse({ status: 200, description: 'Arrêt mis à jour' })
  @ApiResponse({ status: 404, description: 'Arrêt introuvable' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateArretDto) {
    return this.arretService.update(id, dto);
  }

  @ApiBearerAuth()
  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Supprimer un arrêt' })
  @ApiParam({ name: 'id', description: "ID de l'arrêt" })
  @ApiResponse({ status: 200, description: 'Arrêt supprimé' })
  @ApiResponse({ status: 404, description: 'Arrêt introuvable' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.arretService.remove(id);
  }
}
