import type {
  CatalogDescription,
  CatalogRepository,
} from '#champion/domain/repository/catalog.repository';
import type { ChampionSummary } from '#champion/domain/repository/champion.repository';

/** What other contexts can ask about the catalog. */
export class CatalogGetter {
  constructor(private readonly catalog: CatalogRepository) {}

  describe(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogDescription> {
    return this.catalog.describe(championIds, itemIds);
  }

  describeByKeys(keys: readonly number[]): Promise<ReadonlyMap<number, ChampionSummary>> {
    return this.catalog.describeByKeys(keys);
  }
}
