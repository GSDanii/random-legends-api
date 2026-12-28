import { EntitySchema } from 'typeorm';

export interface CatalogSyncRecord {
  id: boolean;
  version: string;
  syncedAt: Date;
}

export const catalogSyncSchema = new EntitySchema<CatalogSyncRecord>({
  name: 'CatalogSync',
  tableName: 'catalog_sync',
  columns: {
    id: { type: 'boolean', primary: true },
    version: { type: 'text' },
    syncedAt: { name: 'synced_at', type: 'timestamptz' },
  },
});
