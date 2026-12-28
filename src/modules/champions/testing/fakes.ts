import type { AppError } from '../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../building-blocks/domain/result';
import type { Catalog, CatalogRepository } from '../application/ports/catalog.repository';
import type { CatalogSource, PublishedCatalog } from '../application/ports/catalog-source';
import type { Favourite, FavouriteRepository } from '../application/ports/favourite.repository';
import type { Champion } from '../domain/champion';
import { championNotFound } from '../domain/errors';
import type { PublishedItem } from '../domain/item';

export const champion: Champion = {
  id: 'Ahri',
  riotKey: 103,
  name: 'Ahri',
  title: 'the Nine-Tailed Fox',
  lore: 'Lore',
  resource: 'Mana',
  difficulty: 5,
  tags: ['Mage'],
  allyTips: [],
  enemyTips: [],
  stats: { hp: 590 },
  skins: [{ num: 0, name: 'default' }],
};

export function publishedItem(id: number, overrides: Partial<PublishedItem> = {}): PublishedItem {
  return {
    id,
    name: `Item ${id}`,
    gold: 3000,
    tags: [],
    buildsFrom: [],
    buildsInto: [],
    onSummonersRift: true,
    purchasable: true,
    inStore: true,
    consumable: false,
    restricted: false,
    ...overrides,
  };
}

/** One pair of boots and five legendary items: the least a catalog can have. */
export const minimumItems: PublishedItem[] = [
  publishedItem(3006, { gold: 1100, tags: ['Boots'], buildsFrom: [1001] }),
  ...[3031, 3032, 3033, 3034, 3035].map((id) => publishedItem(id)),
];

export class FakeCatalogSource implements CatalogSource {
  version: Result<string, AppError> = ok('2.0.0');
  catalog: Result<PublishedCatalog, AppError> = ok({ champions: [champion], items: minimumItems });
  downloads = 0;

  latestVersion(): Promise<Result<string, AppError>> {
    return Promise.resolve(this.version);
  }

  download(): Promise<Result<PublishedCatalog, AppError>> {
    this.downloads += 1;
    return Promise.resolve(this.catalog);
  }
}

export class InMemoryCatalog implements CatalogRepository {
  version: string | undefined;
  saved: Catalog[] = [];
  /** What another process commits while this one waits for the lock. */
  versionCommittedByOthers: string | undefined;

  syncedVersion(): Promise<string | undefined> {
    return Promise.resolve(this.version);
  }

  lock(): Promise<void> {
    this.version = this.versionCommittedByOthers ?? this.version;
    return Promise.resolve();
  }

  save(catalog: Catalog): Promise<void> {
    this.saved.push(catalog);
    this.version = catalog.version;
    return Promise.resolve();
  }
}

/** Knows the champions that exist and keeps one favourite per user and champion. */
export class InMemoryFavourites implements FavouriteRepository {
  champions = new Set([champion.id]);
  saved: Favourite[] = [];

  add(favourite: Favourite): Promise<Result<void, AppError>> {
    if (!this.champions.has(favourite.championId)) return Promise.resolve(err(championNotFound));
    if (!this.find(favourite.userId, favourite.championId)) this.saved.push(favourite);
    return Promise.resolve(ok(undefined));
  }

  remove(userId: string, championId: string): Promise<void> {
    const found = this.find(userId, championId);
    this.saved = this.saved.filter((favourite) => favourite !== found);
    return Promise.resolve();
  }

  private find(userId: string, championId: string): Favourite | undefined {
    return this.saved.find(
      (favourite) => favourite.userId === userId && favourite.championId === championId,
    );
  }
}
