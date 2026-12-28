import type { DataSource } from 'typeorm';
import {
  type ChampionCriteria,
  type ChampionDetail,
  type ChampionPage,
  ChampionRepository,
} from '#champion/domain/repository/champion.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import { toSummary, type VersionedSummaryRow } from './champion-summary.mapper';

type DetailRow = Omit<ChampionDetail, 'imageUrl' | 'skins'> & { version: string };

export class ChampionPostgresRepository extends ChampionRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly urls: DataDragonUrls,
  ) {
    super();
  }

  async matching({ tag, search, page, pageSize }: ChampionCriteria): Promise<ChampionPage> {
    const conditions: string[] = [];
    const parameters: unknown[] = [];
    if (tag) conditions.push(`$${parameters.push(tag)} = ANY (tags)`);
    if (search) {
      // Backslash is the default escape character of LIKE.
      const literal = search.replaceAll(/[\\%_]/g, '\\$&');
      conditions.push(`name ILIKE $${parameters.push(`%${literal}%`)}`);
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = `$${parameters.length + 1}`;
    const offset = `$${parameters.length + 2}`;

    const { manager } = this.dataSource;
    const [counts, rows] = await Promise.all([
      manager.query<{ total: number }[]>(
        `SELECT count(*)::int AS total FROM champions ${where}`,
        parameters,
      ),
      // The version comes with the rows, so their URLs cannot belong to another synchronisation.
      manager.query<VersionedSummaryRow[]>(
        `SELECT id, name, title, tags, version
         FROM champions CROSS JOIN (SELECT version FROM catalog_sync) s ${where}
         ORDER BY name, id LIMIT ${limit} OFFSET ${offset}`,
        [...parameters, pageSize, (page - 1) * pageSize],
      ),
    ]);

    return {
      total: counts[0]?.total ?? 0,
      items: rows.map(({ version, ...row }) => toSummary(row, version, this.urls)),
    };
  }

  async get(id: string): Promise<ChampionDetail | null> {
    const { manager } = this.dataSource;
    const [champions, skins] = await Promise.all([
      manager.query<DetailRow[]>(
        `SELECT c.id, c.name, c.title, c.tags, c.lore, c.resource, c.difficulty,
                c.ally_tips AS "allyTips", c.enemy_tips AS "enemyTips", c.stats, s.version
         FROM champions c CROSS JOIN catalog_sync s
         WHERE c.id = $1`,
        [id],
      ),
      manager.query<{ num: number; name: string }[]>(
        `SELECT num, name FROM champion_skins WHERE champion_id = $1 ORDER BY num`,
        [id],
      ),
    ]);
    const [champion] = champions;
    if (!champion) return null;

    const { version, ...detail } = champion;
    return {
      ...detail,
      imageUrl: this.urls.championImage(version, id),
      skins: skins.map((skin) => ({ ...skin, splashUrl: this.urls.championSplash(id, skin.num) })),
    };
  }

  async existsById(id: string): Promise<boolean> {
    const rows = await this.dataSource.manager.query<unknown[]>(
      `SELECT 1 FROM champions WHERE id = $1`,
      [id],
    );
    return rows.length > 0;
  }
}
