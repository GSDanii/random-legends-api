import type { Champion } from '#/modules/champions/domain/champion';
import type { Item } from '#/modules/champions/domain/item';

export interface Catalog {
  readonly version: string;
  readonly syncedAt: Date;
  readonly champions: Champion[];
  readonly items: Item[];
}

export interface CatalogRepository {
  syncedVersion(): Promise<string | undefined>;
  /** Blocks any other synchronisation until the transaction ends. */
  lock(): Promise<void>;
  /** Champions are never removed; items that are no longer listed become unavailable. */
  save(catalog: Catalog): Promise<void>;
}
