import { VersioningType } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import type { Env } from '#/config/env';

export const APP_OPTIONS = {
  bufferLogs: true,
  bodyParser: false,
};

export function configureApp(
  app: NestExpressApplication,
  { TRUST_PROXY_HOPS }: Pick<Env, 'TRUST_PROXY_HOPS'>,
): void {
  app.useLogger(app.get(Logger));
  // Only the addresses added by our own proxies count: a client can write the rest of the header.
  app.set('trust proxy', TRUST_PROXY_HOPS);
  app.use(helmet());
  app.useBodyParser('json', { limit: '48kb' });
  app.setGlobalPrefix('api', { exclude: ['health/live', 'health/ready'] });
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });
  app.enableShutdownHooks();

  const config = new DocumentBuilder()
    .setTitle('Random Legends API')
    .setVersion('1')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, () =>
    SwaggerModule.createDocument(app, config, { autoTagControllers: false }),
  );
}
