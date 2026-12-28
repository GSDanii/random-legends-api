import type { Champion } from '#/modules/champions/domain/champion';
import type { PublishedItem } from '#/modules/champions/domain/item';

export interface PublishedCatalog {
  readonly champions: Champion[];
  readonly items: PublishedItem[];
}

export interface CatalogSource {
  latestVersion(): Promise<string>;
  download(version: string): Promise<PublishedCatalog>;
}
