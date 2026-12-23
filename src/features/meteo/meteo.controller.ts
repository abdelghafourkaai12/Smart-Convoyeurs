import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MeteoService } from './meteo.service';

@ApiTags('Météo')
@Controller('meteo')
export class MeteoController {
  constructor(private readonly meteoService: MeteoService) {}

  @Get('current')
  @ApiOperation({
    summary:
      'Conditions météo actuelles pour site de démonstration + niveau de risque calculé',
  })
  async getCurrent() {
    return this.meteoService.getCurrentWithRisk();
  }

  @Get('forecast')
  @ApiOperation({
    summary:
      'Prévisions météo 5 jours (3h) pour site de démonstration + niveau de risque par créneau',
  })
  async getForecast() {
    return this.meteoService.getForecastWithRisk();
  }
}
