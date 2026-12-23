import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { DashboardModule } from '../dashboard/dashboard.module';
import { ArretModule } from '../arret/arret.module';
import { ConvoyeurModule } from '../convoyeur/convoyeur.module';
import { MaintenanceModule } from '../maintenance/maintenance.module';
import { PredictionModule } from '../prediction/prediction.module';

@Module({
  imports: [
    DashboardModule,
    ArretModule,
    ConvoyeurModule,
    MaintenanceModule,
    PredictionModule,
  ],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
