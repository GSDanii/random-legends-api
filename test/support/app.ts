import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '#/app.module';
import { parseEnv } from '#/config/env';
import { APP_OPTIONS, configureApp } from '#/configure-app';
import { resetDatabase } from './database';

export async function createTestApp(
  overrides: NodeJS.ProcessEnv = {},
): Promise<NestExpressApplication> {
  const env = parseEnv({ ...process.env, ...overrides });
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.register(env)],
  }).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>(APP_OPTIONS);
  configureApp(app, env);
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();
  await resetDatabase(dataSource);
  return app;
}
