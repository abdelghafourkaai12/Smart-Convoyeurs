import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './features/auth/auth.module';
import { ConvoyeurModule } from './features/convoyeur/convoyeur.module';
import { ArretModule } from './features/arret/arret.module';
import { MaintenanceModule } from './features/maintenance/maintenance.module';
import { DashboardModule } from './features/dashboard/dashboard.module';
import { AiModule } from './features/ai/ai.module';
import { PredictionModule } from './features/prediction/prediction.module';
import { MeteoModule } from './features/meteo/meteo.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    ConvoyeurModule,
    ArretModule,
    MaintenanceModule,
    DashboardModule,
    PredictionModule,
    MeteoModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
