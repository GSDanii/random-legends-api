import { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import { Item } from '#champion/domain/entity/item.entity';
import { ItemKind } from '#champion/domain/enum/item-kind.enum';
import type { CatalogRepository } from '#champion/domain/repository/catalog.repository';
import type { PublishedCatalogRepository } from '#champion/domain/repository/published-catalog.repository';
import { LEGENDARY_ITEMS_PER_BUILD } from '#champion/domain/service/random-build-generator.service';
import type { SaveCatalogTransactionalService } from '#champion/domain/service/save-catalog.transactional-service';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { CatalogIncompleteException } from '#shared/domain/exception/champion/catalog-incomplete.exception';
import type { SyncCatalogCommand } from './sync-catalog.command';

export type SyncReport =
  | { readonly status: 'unchanged'; readonly version: string }
  | {
      readonly status: 'synced';
      readonly version: string;
      readonly champions: number;
      readonly items: number;
    };

export class SyncCatalogHandler implements CommandHandler<SyncCatalogCommand, SyncReport> {
  constructor(
    private readonly published: PublishedCatalogRepository,
    private readonly catalog: CatalogRepository,
    private readonly saveCatalog: SaveCatalogTransactionalService,
  ) {}

  async handle(): Promise<SyncReport> {
    const version = await this.published.getLatestVersion();
    const previous = await this.catalog.getVersion();
    // A catalog saved before it had spells and runes is downloaded again.
    if (previous === version && (await this.catalog.hasSpellsAndRunes())) {
      return { status: 'unchanged', version };
    }

    // Downloaded before the transaction, so no lock is held while waiting for the network.
    const download = await this.published.getCatalog(version);
    const { champions, spells, runes } = download;
    const items = download.items.flatMap((item) => Item.fromPublished(item) ?? []);
    const boots = items.filter((item) => item.kind === ItemKind.Boots).length;
    if (
      champions.length === 0 ||
      boots === 0 ||
      items.length - boots < LEGENDARY_ITEMS_PER_BUILD ||
      spells.length === 0 ||
      runes.length === 0
    ) {
      throw new CatalogIncompleteException();
    }

    const other = await this.saveCatalog.execute(
      { sync: CatalogSync.create(version, new Date()), champions, items, spells, runes },
      previous,
    );
    if (other !== null)
      return {
        status: 'unchanged',
        version: other,
      };
    return {
      status: 'synced',
      version,
      champions: champions.length,
      items: items.length,
    };
  }
}
