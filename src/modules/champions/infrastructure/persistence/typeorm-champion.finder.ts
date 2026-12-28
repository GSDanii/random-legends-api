import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  ChampionDetail,
  ChampionFilter,
  ChampionFinder,
  ChampionPage,
} from '#/modules/champions/application/ports/champion.finder';
import type { DataDragonUrls } from '#/modules/champions/infrastructure/data-dragon/data-dragon-urls';
import { toSummary, type VersionedSummaryRow } from './champion-summary';

type DetailRow = Omit<ChampionDetail, 'imageUrl' | 'skins'> & { version: string };

export class TypeOrmChampionFinder implements ChampionFinder {
  constructor(
    private readonly unitOfWork: TypeOrmUnitOfWork,
    private readonly urls: DataDragonUrls,
  ) {}

  async list({ tag, search, page, pageSize }: ChampionFilter): Promise<ChampionPage> {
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

    const { manager } = this.unitOfWork;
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

  async findById(id: string): Promise<ChampionDetail | undefined> {
    const { manager } = this.unitOfWork;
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
    if (!champion) return undefined;

    const { version, ...detail } = champion;
    return {
      ...detail,
      imageUrl: this.urls.championImage(version, id),
      skins: skins.map((skin) => ({ ...skin, splashUrl: this.urls.championSplash(id, skin.num) })),
    };
  }
}
