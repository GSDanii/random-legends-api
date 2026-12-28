import type { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import type { PostBuild } from '#community/domain/value-object/post-content.value-object';
import { UnknownChampionException } from '#shared/domain/exception/community/unknown-champion.exception';
import { UnknownItemException } from '#shared/domain/exception/community/unknown-item.exception';

export class PostBuildChecker {
  constructor(private readonly catalog: CatalogGetter) {}

  async assertInCatalog(build: PostBuild | null): Promise<void> {
    if (!build) return;
    const { champions, items } = await this.catalog.getChampionsAndItems(
      [build.championId],
      build.itemIds,
    );
    if (!champions.has(build.championId)) throw new UnknownChampionException();
    if (!build.itemIds.every((id) => items.has(id))) throw new UnknownItemException();
  }
}
