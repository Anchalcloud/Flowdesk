import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RequestsModule } from './requests/requests.module.js';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { DepartmentsModule } from './departments/departments.module.js';
import { UserModule } from './user/user.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { EmailModule } from './email/email.module.js';
import { MiddlewareConsumer,  NestModule } from '@nestjs/common';
import { LoggerMiddleware } from './common/middleware/logger/logger.middleware.js';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './common/filters/http-exception/http-exception.filter.js';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    RequestsModule,
    AuthModule,
    DashboardModule,
    DepartmentsModule,
    NotificationsModule,
    UserModule,
    EmailModule,
  ],
  controllers: [AppController],
  providers: [AppService  ,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },   
  ],
 
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
      consumer
        .apply(LoggerMiddleware)
        .forRoutes('*');
    }
}