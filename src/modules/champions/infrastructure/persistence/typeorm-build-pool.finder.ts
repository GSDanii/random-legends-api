import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  BuildItem,
  BuildPoolFinder,
} from '#/modules/champions/application/ports/build-pool.finder';
import type { ChampionSummary } from '#/modules/champions/application/ports/champion.finder';
import type { ChampionTag } from '#/modules/champions/domain/champion';
import type { Item, ItemKind } from '#/modules/champions/domain/item';
import type { BuildPool } from '#/modules/champions/domain/random-build';
import type { DataDragonUrls } from '#/modules/champions/infrastructure/data-dragon/data-dragon-urls';
import { type SummaryRow, toSummary } from './champion-summary';

interface PoolRow {
  version: string;
  champions: SummaryRow[];
  items: Item[];
}

export class TypeOrmBuildPoolFinder implements BuildPoolFinder {
  constructor(
    private readonly unitOfWork: TypeOrmUnitOfWork,
    private readonly urls: DataDragonUrls,
  ) {}

  async find(tag?: ChampionTag): Promise<BuildPool<ChampionSummary, BuildItem>> {
    // A single statement sees a single snapshot, so a synchronisation cannot mix two versions.
    const [row] = await this.unitOfWork.manager.query<PoolRow[]>(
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
      boots: itemsOf('BOOTS'),
      legendaries: itemsOf('LEGENDARY'),
    };
  }
}
