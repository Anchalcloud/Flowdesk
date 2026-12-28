import { Module, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

const logger = new Logger('PrismaModule');
logger.log('PrismaModule file loaded');

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}