import { VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { cleanupOpenApiDoc } from 'nestjs-zod';

export const APP_OPTIONS = { bufferLogs: true, bodyParser: false };

/** HTTP setup shared by the server and the e2e tests. */
export function configureApp(app: NestExpressApplication): void {
  app.useLogger(app.get(Logger));
  app.use(helmet());
  // Room for the longest post even if the client escapes every character.
  app.useBodyParser('json', { limit: '48kb' });
  app.setGlobalPrefix('api', { exclude: ['health/live', 'health/ready'] });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.enableShutdownHooks();

  const config = new DocumentBuilder()
    .setTitle('Random Legends API')
    .setVersion('1')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, () =>
    cleanupOpenApiDoc(SwaggerModule.createDocument(app, config)),
  );
}
