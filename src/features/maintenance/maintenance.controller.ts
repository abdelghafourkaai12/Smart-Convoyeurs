import { MaintenanceQueryDto } from './dto/maintenance-query.dto';
import { CreateMaintenanceDto } from './dto/create-maintenance.dto';
import { UpdateMaintenanceDto } from './dto/update-maintenance.dto';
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
import { MaintenanceService } from './maintenance.service';

@ApiTags('Maintenances')
@ApiBearerAuth()
@Controller('maintenances')
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Lister les maintenances avec filtres et pagination',
  })
  @ApiResponse({ status: 200, description: 'Liste paginée des maintenances' })
  findAll(@Query() query: MaintenanceQueryDto) {
    return this.maintenanceService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Récupérer une maintenance par ID' })
  @ApiResponse({ status: 200, description: 'Maintenance trouvée' })
  @ApiResponse({ status: 404, description: 'Maintenance introuvable' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.maintenanceService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN, Role.INGENIEUR, Role.TECHNICIEN)
  @ApiOperation({ summary: 'Créer une maintenance' })
  @ApiResponse({ status: 201, description: 'Maintenance créée' })
  @ApiResponse({ status: 404, description: 'Convoyeur introuvable' })
  create(@Body() dto: CreateMaintenanceDto) {
    return this.maintenanceService.create(dto);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.INGENIEUR)
  @ApiOperation({ summary: 'Modifier une maintenance' })
  @ApiResponse({ status: 200, description: 'Maintenance mise à jour' })
  @ApiResponse({
    status: 404,
    description: 'Maintenance ou convoyeur introuvable',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMaintenanceDto,
  ) {
    return this.maintenanceService.update(id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Supprimer une maintenance' })
  @ApiResponse({ status: 200, description: 'Maintenance supprimée' })
  @ApiResponse({
    status: 400,
    description: 'Statut non autorisé pour suppression',
  })
  @ApiResponse({ status: 404, description: 'Maintenance introuvable' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.maintenanceService.remove(id);
  }
}
