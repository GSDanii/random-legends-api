import type { Clock } from '../../../../building-blocks/application/clock';
import type { CommandHandler } from '../../../../building-blocks/application/command-handler';
import type { UnitOfWork } from '../../../../building-blocks/application/unit-of-work';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import { catalogIncomplete } from '../../domain/errors';
import { buildItems } from '../../domain/item';
import { LEGENDARY_ITEMS_PER_BUILD } from '../../domain/random-build';
import type { CatalogRepository } from '../ports/catalog.repository';
import type { CatalogSource } from '../ports/catalog-source';

export type SyncReport =
  | { readonly status: 'unchanged'; readonly version: string }
  | {
      readonly status: 'synced';
      readonly version: string;
      readonly champions: number;
      readonly items: number;
    };

export class SyncCatalogHandler implements CommandHandler<void, Result<SyncReport, AppError>> {
  constructor(
    private readonly source: CatalogSource,
    private readonly catalog: CatalogRepository,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: Clock,
  ) {}

  async execute(): Promise<Result<SyncReport, AppError>> {
    const latest = await this.source.latestVersion();
    if (!latest.ok) return latest;
    const version = latest.value;
    const unchanged = { status: 'unchanged', version } as const;
    const previous = await this.catalog.syncedVersion();
    if (previous === version) return ok(unchanged);

    // Downloaded before the transaction, so no lock is held while waiting for the network.
    const download = await this.source.download(version);
    if (!download.ok) return download;
    const { champions } = download.value;
    const items = buildItems(download.value.items);
    const boots = items.filter((item) => item.kind === 'BOOTS').length;
    if (champions.length === 0 || boots === 0 || items.length - boots < LEGENDARY_ITEMS_PER_BUILD) {
      return err(catalogIncomplete);
    }

    return this.unitOfWork.run<SyncReport, AppError>(async () => {
      await this.catalog.lock();
      // Another synchronisation may have finished during the download, even with a newer version.
      const current = await this.catalog.syncedVersion();
      if (current !== undefined && current !== previous) {
        return ok({ status: 'unchanged', version: current });
      }

      await this.catalog.save({ version, syncedAt: this.clock.now(), champions, items });
      return ok({ status: 'synced', version, champions: champions.length, items: items.length });
    });
  }
}
