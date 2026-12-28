import type {
  CatalogEntries,
  CatalogRepository,
  CatalogPicture,
} from '#champion/domain/repository/catalog.repository';
import type { ChampionSummary } from '#champion/domain/repository/champion.repository';

export class CatalogGetter {
  constructor(private readonly catalog: CatalogRepository) {}

  async getChampionsAndItems(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogEntries> {
    return await this.catalog.getChampionsAndItems(championIds, itemIds);
  }

  async getChampionsByKeys(keys: readonly number[]): Promise<ReadonlyMap<number, ChampionSummary>> {
    return await this.catalog.getChampionsByKeys(keys);
  }

  async getItemPictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>> {
    return await this.catalog.getItemPictures(ids);
  }

  async getSpellPictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>> {
    return await this.catalog.getSpellPictures(ids);
  }

  async getRunePictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>> {
    return await this.catalog.getRunePictures(ids);
  }
}
