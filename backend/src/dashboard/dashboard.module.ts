import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service.js';
import { DashboardController } from './dashboard.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthModule } from '../auth/auth.module.js';


@Module({
  imports :[PrismaModule,  AuthModule],
  providers: [DashboardService],
  controllers: [DashboardController]
})
export class DashboardModule {}
