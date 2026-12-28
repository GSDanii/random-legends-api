import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  CatalogDescription,
  CatalogDirectory,
} from '#/modules/champions/application/contracts/catalog-directory';
import type { DataDragonUrls } from '#/modules/champions/infrastructure/data-dragon/data-dragon-urls';

interface DescriptionRow {
  version: string;
  champions: { id: string; name: string }[];
  items: { id: number; name: string }[];
}

export class TypeOrmCatalogDirectory implements CatalogDirectory {
  constructor(
    private readonly unitOfWork: TypeOrmUnitOfWork,
    private readonly urls: DataDragonUrls,
  ) {}

  async describe(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogDescription> {
    // A single statement sees a single snapshot, so a synchronisation cannot mix two versions.
    const [row] = await this.unitOfWork.manager.query<DescriptionRow[]>(
      `SELECT version,
         (SELECT coalesce(json_agg(c), '[]') FROM (
            SELECT id, name FROM champions WHERE id = ANY ($1::text[])
          ) c) AS champions,
         (SELECT coalesce(json_agg(i), '[]') FROM (
            SELECT id, name FROM items WHERE id = ANY ($2::int[])
          ) i) AS items
       FROM catalog_sync`,
      [championIds, itemIds],
    );
    if (!row) return { champions: new Map(), items: new Map() };

    return {
      champions: new Map(
        row.champions.map(({ id, name }) => [
          id,
          { id, name, imageUrl: this.urls.championImage(row.version, id) },
        ]),
      ),
      items: new Map(
        row.items.map(({ id, name }) => [
          id,
          { id, name, imageUrl: this.urls.itemImage(row.version, id) },
        ]),
      ),
    };
  }
}
