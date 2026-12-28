import type { DataSource } from 'typeorm';
import { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import { Champion } from '#champion/domain/entity/champion.entity';
import { FavouriteChampion } from '#champion/domain/entity/favourite-champion.entity';
import type { ChampionPage } from '#champion/domain/repository/champion.repository';
import type {
  FavouriteChampionCriteria,
  FavouriteChampionRepository,
} from '#champion/domain/repository/favourite-champion.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import { SUMMARY_COLUMNS, toSummary, type VersionedSummaryRow } from './champion-summary.mapper';

export class FavouriteChampionPostgresRepository implements FavouriteChampionRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly urls: DataDragonUrls,
  ) {}

  async matching({ userId, page, pageSize }: FavouriteChampionCriteria): Promise<ChampionPage> {
    const [total, rows] = await Promise.all([
      this.favourites.countBy({ userId }),
      this.favourites
        .createQueryBuilder('favourite')
        .innerJoin(Champion, 'champion', 'champion.id = favourite.championId')
        .innerJoin(CatalogSync, 'sync', 'TRUE')
        .select(SUMMARY_COLUMNS)
        .where('favourite.userId = :userId', { userId })
        .orderBy('favourite.createdAt', 'DESC')
        .addOrderBy('champion.id')
        .limit(pageSize)
        .offset((page - 1) * pageSize)
        .getRawMany<VersionedSummaryRow>(),
    ]);

    return {
      total,
      items: rows.map(({ version, ...row }) => toSummary(row, version, this.urls)),
    };
  }

  async save(favourite: FavouriteChampion): Promise<void> {
    await this.favourites.createQueryBuilder().insert().values(favourite).orIgnore().execute();
  }

  async delete(userId: string, championId: string): Promise<void> {
    await this.favourites.delete({ userId, championId });
  }

  private get favourites() {
    return this.dataSource.getRepository(FavouriteChampion);
  }
}
