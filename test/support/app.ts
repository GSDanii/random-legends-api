import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module';
import { parseEnv } from '../../src/config/env';
import { APP_OPTIONS, configureApp } from '../../src/configure-app';
import { resetDatabase } from './database';

export async function createTestApp(
  overrides: NodeJS.ProcessEnv = {},
): Promise<NestExpressApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.register(parseEnv({ ...process.env, ...overrides }))],
  }).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>(APP_OPTIONS);
  configureApp(app);
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();
  await resetDatabase(dataSource);
  return app;
}
