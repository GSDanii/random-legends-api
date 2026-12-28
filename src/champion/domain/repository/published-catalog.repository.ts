import type { Champion } from '#champion/domain/entity/champion.entity';
import type { PublishedItem } from '#champion/domain/entity/item.entity';

export interface PublishedCatalog {
  readonly champions: Champion[];
  readonly items: PublishedItem[];
}

export abstract class PublishedCatalogRepository {
  abstract getLatestVersion(): Promise<string>;
  abstract getCatalog(version: string): Promise<PublishedCatalog>;
}
