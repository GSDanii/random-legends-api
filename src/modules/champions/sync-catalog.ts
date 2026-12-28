// Wiring of the synchronisation, which runs without the HTTP application.
import { DataSource } from 'typeorm';
import type { AppError } from '../../building-blocks/domain/app-error';
import type { Result } from '../../building-blocks/domain/result';
import { SystemClock } from '../../building-blocks/infrastructure/system-clock';
import { TypeOrmUnitOfWork } from '../../building-blocks/infrastructure/typeorm-unit-of-work';
import type { SyncEnv } from '../../config/env';
import { databaseOptions } from '../../database/database.options';
import { SyncCatalogHandler, type SyncReport } from './application/commands/sync-catalog.handler';
import { DataDragonCatalogSource } from './infrastructure/data-dragon/data-dragon-catalog-source';
import { DataDragonUrls } from './infrastructure/data-dragon/data-dragon-urls';
import { championsSchemas } from './infrastructure/persistence/schemas';
import { TypeOrmCatalogRepository } from './infrastructure/persistence/typeorm-catalog.repository';

export async function syncCatalog(env: SyncEnv): Promise<Result<SyncReport, AppError>> {
  const dataSource = new DataSource({
    ...databaseOptions(env.DATABASE_URL),
    entities: championsSchemas,
  });
  await dataSource.initialize();
  try {
    const unitOfWork = new TypeOrmUnitOfWork(dataSource);
    const handler = new SyncCatalogHandler(
      new DataDragonCatalogSource(new DataDragonUrls(env.DATA_DRAGON_URL)),
      new TypeOrmCatalogRepository(unitOfWork),
      unitOfWork,
      new SystemClock(),
    );
    return await handler.execute();
  } finally {
    await dataSource.destroy();
  }
}
