import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';


async function bootstrap() {
  
  const app = await NestFactory.create(AppModule);

  app.enableCors({
       origin: [
          "http://localhost:5173",
          "http://localhost:5174",
      ],
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key',],
  });

  const config = new DocumentBuilder()
    .setTitle('FlowDesk API')
    .setDescription('API documentation for the FlowDesk request management system')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api-docs', app, document);
  
  app.useGlobalPipes(
    new ValidationPipe({ 
      whitelist: true ,
      transform: true,
      forbidNonWhitelisted: true, }),
  );

  await app.listen(process.env.PORT ?? 3000);


}

await bootstrap();