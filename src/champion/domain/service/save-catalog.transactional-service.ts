import type { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import type { Champion } from '#champion/domain/entity/champion.entity';
import type { Item } from '#champion/domain/entity/item.entity';

export interface NewCatalog {
  readonly sync: CatalogSync;
  readonly champions: Champion[];
  readonly items: Item[];
}

export abstract class SaveCatalogTransactionalService {
  /**
   * Saves the catalog in one transaction, with any other synchronisation locked out. Champions are
   * never removed; items that are no longer listed become unavailable.
   * Writes nothing, and returns the version found, when it is no longer `previousVersion`: another
   * synchronisation finished first, perhaps with a newer one.
   */
  abstract execute(catalog: NewCatalog, previousVersion: string | null): Promise<string | null>;
}
