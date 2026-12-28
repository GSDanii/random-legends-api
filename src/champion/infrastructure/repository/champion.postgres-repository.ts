import type { DataSource } from 'typeorm';
import { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import { ChampionSkin } from '#champion/domain/entity/champion-skin.entity';
import { Champion } from '#champion/domain/entity/champion.entity';
import type {
  ChampionCriteria,
  ChampionDetail,
  ChampionPage,
  ChampionRepository,
} from '#champion/domain/repository/champion.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import { SUMMARY_COLUMNS, toSummary, type VersionedSummaryRow } from './champion-summary.mapper';

type DetailRow = Omit<ChampionDetail, 'imageUrl' | 'portraitUrl' | 'skins'> & { version: string };

export class ChampionPostgresRepository implements ChampionRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly urls: DataDragonUrls,
  ) {}

  async matching({ tag, search, page, pageSize }: ChampionCriteria): Promise<ChampionPage> {
    const query = this.champions.createQueryBuilder('champion');
    if (tag) query.andWhere(':tag = ANY (champion.tags)', { tag });
    if (search) {
      const literal = search.replaceAll(/[\\%_]/g, '\\$&');
      query.andWhere('champion.name ILIKE :name', { name: `%${literal}%` });
    }

    const [total, rows] = await Promise.all([
      query.getCount(),
      query
        .clone()
        .innerJoin(CatalogSync, 'sync', 'TRUE')
        .select(SUMMARY_COLUMNS)
        .orderBy('champion.name')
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

  async get(id: string): Promise<ChampionDetail | null> {
    const [champion, skins] = await Promise.all([
      this.champions
        .createQueryBuilder('champion')
        .innerJoin(CatalogSync, 'sync', 'TRUE')
        .select([
          ...SUMMARY_COLUMNS,
          'champion.lore AS lore',
          'champion.resource AS resource',
          'champion.difficulty AS difficulty',
          'champion.allyTips AS "allyTips"',
          'champion.enemyTips AS "enemyTips"',
          'champion.stats AS stats',
        ])
        .where('champion.id = :id', { id })
        .getRawOne<DetailRow>(),
      this.dataSource.getRepository(ChampionSkin).find({
        where: { championId: id },
        order: { num: 'ASC' },
      }),
    ]);
    if (!champion) return null;

    const { version, ...detail } = champion;
    return {
      ...detail,
      imageUrl: this.urls.championImage(version, id),
      portraitUrl: this.urls.championPortrait(id),
      skins: skins.map(({ num, name }) => ({
        num,
        name,
        splashUrl: this.urls.championSplash(id, num),
      })),
    };
  }

  async existsById(id: string): Promise<boolean> {
    return await this.champions.existsBy({ id });
  }

  private get champions() {
    return this.dataSource.getRepository(Champion);
  }
}
