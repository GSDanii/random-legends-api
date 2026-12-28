import type { DataSource } from 'typeorm';
import { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import type { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import { ItemKind } from '#champion/domain/enum/item-kind.enum';
import {
  type BuildItem,
  type BuildPool,
  type CatalogDescription,
  CatalogRepository,
} from '#champion/domain/repository/catalog.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import { type SummaryRow, toSummary } from './champion-summary.mapper';

interface PoolRow {
  version: string;
  champions: SummaryRow[];
  items: (Omit<BuildItem, 'imageUrl'> & { kind: ItemKind })[];
}

interface DescriptionRow {
  version: string;
  champions: { id: string; name: string }[];
  items: { id: number; name: string }[];
}

export class CatalogPostgresRepository extends CatalogRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly urls: DataDragonUrls,
  ) {
    super();
  }

  async getVersion(): Promise<string | null> {
    const synced = await this.dataSource.getRepository(CatalogSync).findOneBy({ id: true });
    return synced?.version ?? null;
  }

  async getBuildPool(tag?: ChampionTag): Promise<BuildPool> {
    // A single statement sees a single snapshot, so a synchronisation cannot mix two versions.
    const [row] = await this.dataSource.manager.query<PoolRow[]>(
      `SELECT version,
         (SELECT coalesce(json_agg(c), '[]') FROM (
            SELECT id, name, title, tags FROM champions
            WHERE $1::text IS NULL OR $1 = ANY (tags)
          ) c) AS champions,
         (SELECT coalesce(json_agg(i), '[]') FROM (
            SELECT id, name, gold, kind FROM items WHERE available
          ) i) AS items
       FROM catalog_sync`,
      [tag ?? null],
    );
    if (!row) return { champions: [], boots: [], legendaries: [] };

    const itemsOf = (kind: ItemKind): BuildItem[] =>
      row.items
        .filter((item) => item.kind === kind)
        .map(({ id, name, gold }) => ({
          id,
          name,
          gold,
          imageUrl: this.urls.itemImage(row.version, id),
        }));

    return {
      champions: row.champions.map((champion) => toSummary(champion, row.version, this.urls)),
      boots: itemsOf(ItemKind.Boots),
      legendaries: itemsOf(ItemKind.Legendary),
    };
  }

  async describe(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogDescription> {
    // A single statement sees a single snapshot, so a synchronisation cannot mix two versions.
    const [row] = await this.dataSource.manager.query<DescriptionRow[]>(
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
