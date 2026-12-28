import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type { ChampionPage } from '#/modules/champions/application/ports/champion.finder';
import type {
  FavouriteFilter,
  FavouriteFinder,
} from '#/modules/champions/application/ports/favourite.finder';
import type { DataDragonUrls } from '#/modules/champions/infrastructure/data-dragon/data-dragon-urls';
import { toSummary, type VersionedSummaryRow } from './champion-summary';

export class TypeOrmFavouriteFinder implements FavouriteFinder {
  constructor(
    private readonly unitOfWork: TypeOrmUnitOfWork,
    private readonly urls: DataDragonUrls,
  ) {}

  async list({ userId, page, pageSize }: FavouriteFilter): Promise<ChampionPage> {
    const { manager } = this.unitOfWork;
    const [counts, rows] = await Promise.all([
      manager.query<{ total: number }[]>(
        `SELECT count(*)::int AS total FROM favourite_champions WHERE user_id = $1`,
        [userId],
      ),
      // The version comes with the rows, so their URLs cannot belong to another synchronisation.
      manager.query<VersionedSummaryRow[]>(
        `SELECT c.id, c.name, c.title, c.tags, s.version
         FROM favourite_champions f JOIN champions c ON c.id = f.champion_id
         CROSS JOIN catalog_sync s
         WHERE f.user_id = $1
         ORDER BY f.created_at DESC, c.id LIMIT $2 OFFSET $3`,
        [userId, pageSize, (page - 1) * pageSize],
      ),
    ]);

    return {
      total: counts[0]?.total ?? 0,
      items: rows.map(({ version, ...row }) => toSummary(row, version, this.urls)),
    };
  }
}
