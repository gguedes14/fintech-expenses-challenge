import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  const viewUrl = process.env.VIEW_URL;
  const viewPort = process.env.VIEW_PORT;

  app.use(helmet());
  app.enableCors({
    origin: viewPort ? `${viewUrl}:${viewPort}` : viewUrl,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 2500);

  Logger.log(`Server running on port ${process.env.PORT ?? 2500}`);
}

bootstrap();
