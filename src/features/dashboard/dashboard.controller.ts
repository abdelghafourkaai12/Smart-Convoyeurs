import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Public()
  @Get('overview')
  @ApiOperation({
    summary:
      'KPI globaux : convoyeurs, arrêts, disponibilité, MTTR, MTBF, risque',
  })
  overview() {
    return this.dashboardService.overview();
  }

  @Public()
  @Get('arrets-par-cause')
  @ApiOperation({
    summary: "Top causes d'arrêts (nombre + durée), triées par fréquence",
  })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 15 })
  arretsParCause(@Query('limit') limit?: string) {
    const n = limit
      ? Math.min(Math.max(parseInt(limit, 10) || 15, 1), 100)
      : 15;
    return this.dashboardService.arretsParCause(n);
  }

  @Public()
  @Get('arrets-par-categorie')
  @ApiOperation({
    summary:
      'Arrêts regroupés par catégorie de cause (MAINTENANCE, METEO, etc.)',
  })
  arretsParCategorie() {
    return this.dashboardService.arretsParCategorie();
  }

  @Public()
  @Get('arrets-par-mois')
  @ApiOperation({ summary: "Nombre d'arrêts et heures d'arrêt par mois" })
  arretsParMois() {
    return this.dashboardService.arretsParMois();
  }

  @Public()
  @Get('top-convoyeurs')
  @ApiOperation({ summary: "Top convoyeurs ayant le plus d'arrêts" })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  topConvoyeurs(@Query('limit') limit?: string) {
    const n = limit ? Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50) : 10;
    return this.dashboardService.topConvoyeurs(n);
  }

  @Public()
  @Get('maintenance-overview')
  @ApiOperation({
    summary: "Vue d'ensemble maintenance : répartition, statuts, prochaines",
  })
  maintenanceOverview() {
    return this.dashboardService.maintenanceOverview();
  }

  @Public()
  @Get('meteo-overview')
  @ApiOperation({
    summary:
      'Conditions météo actuelles site de démonstration + prévisions 48h',
  })
  meteoOverview() {
    return this.dashboardService.meteoOverview();
  }
}
