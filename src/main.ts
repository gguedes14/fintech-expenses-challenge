import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());
  app.enableCors();

  await app.listen(process.env.PORT ?? 2500);

  Logger.log(`Server running on port ${process.env.PORT ?? 2500}`);
}

bootstrap();
