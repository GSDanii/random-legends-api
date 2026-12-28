import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import { CatalogIncompleteError } from '#/modules/champions/domain/errors';
import { buildItems } from '#/modules/champions/domain/item';
import { LEGENDARY_ITEMS_PER_BUILD } from '#/modules/champions/domain/random-build';
import type { CatalogRepository } from '#/modules/champions/application/ports/catalog.repository';
import type { CatalogSource } from '#/modules/champions/application/ports/catalog-source';

export type SyncReport =
  | { readonly status: 'unchanged'; readonly version: string }
  | {
      readonly status: 'synced';
      readonly version: string;
      readonly champions: number;
      readonly items: number;
    };

export class SyncCatalogHandler implements CommandHandler<void, SyncReport> {
  constructor(
    private readonly source: CatalogSource,
    private readonly catalog: CatalogRepository,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: Clock,
  ) {}

  async execute(): Promise<SyncReport> {
    const version = await this.source.latestVersion();
    const unchanged = { status: 'unchanged', version } as const;
    const previous = await this.catalog.syncedVersion();
    if (previous === version) return unchanged;

    // Downloaded before the transaction, so no lock is held while waiting for the network.
    const download = await this.source.download(version);
    const { champions } = download;
    const items = buildItems(download.items);
    const boots = items.filter((item) => item.kind === 'BOOTS').length;
    if (champions.length === 0 || boots === 0 || items.length - boots < LEGENDARY_ITEMS_PER_BUILD) {
      throw new CatalogIncompleteError();
    }

    return this.unitOfWork.run<SyncReport>(async () => {
      await this.catalog.lock();
      // Another synchronisation may have finished during the download, even with a newer version.
      const current = await this.catalog.syncedVersion();
      if (current !== undefined && current !== previous) {
        return { status: 'unchanged', version: current };
      }

      await this.catalog.save({ version, syncedAt: this.clock.now(), champions, items });
      return { status: 'synced', version, champions: champions.length, items: items.length };
    });
  }
}
