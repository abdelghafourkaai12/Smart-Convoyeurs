import { Module } from '@nestjs/common';
import { ConvoyeurService } from './convoyeur.service';
import { ConvoyeurController } from './convoyeur.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ConvoyeurController],
  providers: [ConvoyeurService],
  exports: [ConvoyeurService],
})
export class ConvoyeurModule {}
