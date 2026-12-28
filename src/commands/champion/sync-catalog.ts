import { type DynamicModule, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChampionModule } from '#champion/champion.module';
import { SyncCatalogCommand } from '#champion/application/catalog/sync-catalog/sync-catalog.command';
import {
  SyncCatalogHandler,
  type SyncReport,
} from '#champion/application/catalog/sync-catalog/sync-catalog.handler';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { RiotModule } from '#shared/infrastructure/wrapper/riot.module';
import { runCommand } from '#/commands/run-command';
import { loadSyncEnv, type SyncEnv } from '#/config/env';
import { databaseOptions } from '#/database/database.options';

@Module({})
class SyncCatalogModule {
  static register(env: SyncEnv): DynamicModule {
    return {
      module: SyncCatalogModule,
      imports: [
        TypeOrmModule.forRoot({
          ...databaseOptions(env.DATABASE_URL),
          autoLoadEntities: true,
          retryAttempts: 0,
        }),
        {
          ...ChampionModule.register(env, RiotModule.register({ RIOT_API_URL: '' })),
          controllers: [],
        },
      ],
    };
  }
}

export async function syncCatalog(env: SyncEnv): Promise<SyncReport> {
  const app = await NestFactory.createApplicationContext(SyncCatalogModule.register(env), {
    abortOnError: false,
    logger: ['error', 'warn'],
  });
  try {
    const handler: CommandHandler<SyncCatalogCommand, SyncReport> = app.get(SyncCatalogHandler);
    return await handler.handle(new SyncCatalogCommand());
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  void runCommand('Catalog sync', async () => {
    const report = await syncCatalog(loadSyncEnv());
    process.stdout.write(
      report.status === 'unchanged'
        ? `Catalog already at version ${report.version}\n`
        : `Catalog synced to version ${report.version}: ${report.champions} champions, ${report.items} items\n`,
    );
  });
}
