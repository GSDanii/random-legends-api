import type {
  CatalogDescription,
  CatalogRepository,
} from '#champion/domain/repository/catalog.repository';
import type { ChampionSummary } from '#champion/domain/repository/champion.repository';

export class CatalogGetter {
  constructor(private readonly catalog: CatalogRepository) {}

  async describe(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogDescription> {
    return await this.catalog.describe(championIds, itemIds);
  }

  async describeByKeys(keys: readonly number[]): Promise<ReadonlyMap<number, ChampionSummary>> {
    return await this.catalog.describeByKeys(keys);
  }
}
