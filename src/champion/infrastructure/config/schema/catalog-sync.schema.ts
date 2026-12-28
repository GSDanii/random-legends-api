import { EntitySchema } from 'typeorm';
import { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';

export const catalogSyncSchema = new EntitySchema<CatalogSync>({
  name: 'CatalogSync',
  target: CatalogSync,
  tableName: 'catalog_sync',
  columns: {
    id: {
      type: 'boolean',
      primary: true,
    },
    version: {
      type: 'text',
    },
    syncedAt: {
      name: 'synced_at',
      type: 'timestamptz',
    },
  },
});
