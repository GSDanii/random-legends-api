import type { DataSource } from 'typeorm';
import type { FavouriteChampion } from '#champion/domain/entity/favourite-champion.entity';
import type { ChampionPage } from '#champion/domain/repository/champion.repository';
import {
  type FavouriteChampionCriteria,
  FavouriteChampionRepository,
} from '#champion/domain/repository/favourite-champion.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import { toSummary, type VersionedSummaryRow } from './champion-summary.mapper';

export class FavouriteChampionPostgresRepository extends FavouriteChampionRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly urls: DataDragonUrls,
  ) {
    super();
  }

  async matching({ userId, page, pageSize }: FavouriteChampionCriteria): Promise<ChampionPage> {
    const { manager } = this.dataSource;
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

  async save({ userId, championId, createdAt }: FavouriteChampion): Promise<void> {
    await this.dataSource.manager.query(
      `INSERT INTO favourite_champions (user_id, champion_id, created_at)
         VALUES ($1, $2, $3) ON CONFLICT (user_id, champion_id) DO NOTHING`,
      [userId, championId, createdAt],
    );
  }

  async delete(userId: string, championId: string): Promise<void> {
    await this.dataSource.manager.query(
      `DELETE FROM favourite_champions WHERE user_id = $1 AND champion_id = $2`,
      [userId, championId],
    );
  }
}
