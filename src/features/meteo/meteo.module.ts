import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MeteoController } from './meteo.controller';
import { MeteoService } from './meteo.service';

@Module({
  imports: [HttpModule.register({ timeout: 10000 })],
  controllers: [MeteoController],
  providers: [MeteoService],
  exports: [MeteoService],
})
export class MeteoModule {}
