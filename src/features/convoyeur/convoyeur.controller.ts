import { ConvoyeurQueryDto } from './dto/convoyeur-query.dto';
import { CreateConvoyeurDto } from './dto/create-convoyeur.dto';
import { UpdateConvoyeurDto } from './dto/update-convoyeur.dto';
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
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { ConvoyeurService } from './convoyeur.service';

@ApiTags('Convoyeurs')
@ApiBearerAuth()
@Controller('convoyeurs')
export class ConvoyeurController {
  constructor(private readonly convoyeurService: ConvoyeurService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Liste paginée des convoyeurs avec filtres' })
  @ApiResponse({ status: 200, description: 'Paginated result' })
  findAll(@Query() query: ConvoyeurQueryDto) {
    return this.convoyeurService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: "Détail d'un convoyeur" })
  @ApiResponse({ status: 200, description: 'Convoyeur trouvé' })
  @ApiResponse({ status: 404, description: 'Convoyeur introuvable' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.convoyeurService.findOne(id);
  }

  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Créer un convoyeur' })
  @ApiResponse({ status: 201, description: 'Convoyeur créé' })
  @ApiResponse({ status: 400, description: 'Données invalides ou doublon' })
  create(@Body() dto: CreateConvoyeurDto) {
    return this.convoyeurService.create(dto);
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un convoyeur' })
  @ApiResponse({ status: 200, description: 'Convoyeur mis à jour' })
  @ApiResponse({ status: 404, description: 'Convoyeur introuvable' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateConvoyeurDto,
  ) {
    return this.convoyeurService.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un convoyeur' })
  @ApiResponse({ status: 200, description: 'Convoyeur supprimé' })
  @ApiResponse({ status: 404, description: 'Convoyeur introuvable' })
  @ApiResponse({ status: 400, description: 'Arrêts associés existants' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.convoyeurService.remove(id);
  }
}
