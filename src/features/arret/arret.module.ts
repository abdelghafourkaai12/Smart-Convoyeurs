import { Module } from '@nestjs/common';
import { ArretService } from './arret.service';
import { ArretController } from './arret.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ArretController],
  providers: [ArretService],
  exports: [ArretService],
})
export class ArretModule {}
