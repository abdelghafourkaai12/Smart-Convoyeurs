import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PredictionService } from './prediction.service';

@ApiTags('Prédictions')
@ApiBearerAuth()
@Controller('prediction')
export class PredictionController {
  constructor(private readonly predictionService: PredictionService) {}

  @Get('overview')
  @ApiOperation({
    summary:
      "Vue d'ensemble des prédictions : nombre de convoyeurs critiques, à risque élevé, modérés, faibles, impact météo",
  })
  overview() {
    return this.predictionService.overview();
  }

  @Get('convoyeurs')
  @ApiOperation({
    summary:
      'Liste de tous les convoyeurs triés par riskScore décroissant (heuristic rule-based)',
  })
  all() {
    return this.predictionService.computeAll();
  }

  @Get('convoyeur/:id')
  @ApiOperation({
    summary: "Prédiction détaillée d'un convoyeur par son ID numérique",
  })
  one(@Param('id', ParseIntPipe) id: number) {
    return this.predictionService.computeForConvoyeur(id);
  }
}
