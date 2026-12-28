import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { loadEnv } from './config/env';
import { APP_OPTIONS, configureApp } from './configure-app';

async function bootstrap(): Promise<void> {
  const env = loadEnv();
  const app = await NestFactory.create<NestExpressApplication>(
    AppModule.register(env),
    APP_OPTIONS,
  );
  configureApp(app);
  await app.listen(env.PORT);
}

bootstrap().catch((error: unknown) => {
  // The logger may not exist yet, so this goes straight to stderr.
  process.stderr.write(`${error instanceof Error ? error.message : 'Startup failed'}\n`);
  process.exit(1);
});
