import type { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import type { Champion } from '#champion/domain/entity/champion.entity';
import type { Item } from '#champion/domain/entity/item.entity';

export interface NewCatalog {
  readonly sync: CatalogSync;
  readonly champions: Champion[];
  readonly items: Item[];
}

export abstract class SaveCatalogTransactionalService {
  abstract execute(catalog: NewCatalog, previousVersion: string | null): Promise<string | null>;
}
