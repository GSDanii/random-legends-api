import { type DataSource, In } from 'typeorm';
import { CatalogSync } from '#champion/domain/entity/catalog-sync.entity';
import { Champion } from '#champion/domain/entity/champion.entity';
import type { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import { ItemKind } from '#champion/domain/enum/item-kind.enum';
import { Rune } from '#champion/domain/entity/rune.entity';
import { SummonerSpell } from '#champion/domain/entity/summoner-spell.entity';
import type {
  BuildItem,
  BuildPool,
  CatalogEntries,
  CatalogPicture,
  CatalogRepository,
} from '#champion/domain/repository/catalog.repository';
import type { ChampionSummary } from '#champion/domain/repository/champion.repository';
import type { DataDragonUrls } from '#champion/infrastructure/service/data-dragon-urls.service';
import {
  SUMMARY_COLUMNS,
  type SummaryRow,
  toSummary,
  type VersionedSummaryRow,
} from './champion-summary.mapper';

interface PoolRow {
  version: string;
  champions: SummaryRow[];
  items: (Omit<BuildItem, 'imageUrl'> & { kind: ItemKind })[];
}

interface CatalogEntriesRow {
  version: string;
  champions: { id: string; name: string }[];
  items: { id: number; name: string }[];
}

export class CatalogPostgresRepository implements CatalogRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly urls: DataDragonUrls,
  ) {}

  async getVersion(): Promise<string | null> {
    const synced = await this.dataSource.getRepository(CatalogSync).findOneBy({ id: true });
    return synced?.version ?? null;
  }

  async hasSpellsAndRunes(): Promise<boolean> {
    const [hasSpells, hasRunes] = await Promise.all([
      this.dataSource.getRepository(SummonerSpell).exists(),
      this.dataSource.getRepository(Rune).exists(),
    ]);
    return hasSpells && hasRunes;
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
    if (!row)
      return {
        champions: [],
        boots: [],
        legendaries: [],
      };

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

  async getChampionsByKeys(keys: readonly number[]): Promise<ReadonlyMap<number, ChampionSummary>> {
    const rows = await this.dataSource
      .getRepository(Champion)
      .createQueryBuilder('champion')
      .innerJoin(CatalogSync, 'sync', 'TRUE')
      .select([...SUMMARY_COLUMNS, 'champion.riotKey AS key'])
      .where('champion.riotKey = ANY (:keys)', { keys })
      .orderBy('champion.name')
      .addOrderBy('champion.id')
      .getRawMany<VersionedSummaryRow & { key: number }>();
    return new Map(
      rows.map(({ key, version, ...row }) => [key, toSummary(row, version, this.urls)]),
    );
  }

  async getChampionsAndItems(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogEntries> {
    // A single statement sees a single snapshot, so a synchronisation cannot mix two versions.
    const [row] = await this.dataSource.manager.query<CatalogEntriesRow[]>(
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
    if (!row)
      return {
        champions: new Map(),
        items: new Map(),
      };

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

  async getItemPictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>> {
    const [version, { items }] = await Promise.all([
      this.getVersion(),
      this.getChampionsAndItems([], ids),
    ]);
    return new Map(
      ids.map((id) => [
        id,
        items.get(id) ?? {
          id,
          name: null,
          imageUrl: version && this.urls.itemImage(version, id),
        },
      ]),
    );
  }

  async getSpellPictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>> {
    // One statement for the spells and the version their images are under.
    const rows = await this.dataSource
      .getRepository(SummonerSpell)
      .createQueryBuilder('spell')
      .innerJoin(CatalogSync, 'sync', 'TRUE')
      .select([
        'spell.id AS id',
        'spell.name AS name',
        'spell.image AS image',
        'sync.version AS version',
      ])
      .where('spell.id = ANY (:ids)', { ids })
      .getRawMany<{ id: number; name: string; image: string; version: string }>();
    const found = new Map(
      rows.map(({ id, name, image, version }) => [
        id,
        { id, name, imageUrl: this.urls.spellImage(version, image) },
      ]),
    );
    return new Map(
      ids.map((id) => [
        id,
        found.get(id) ?? {
          id,
          name: null,
          imageUrl: null,
        },
      ]),
    );
  }

  async getRunePictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>> {
    const runes = await this.dataSource.getRepository(Rune).findBy({ id: In(ids) });
    const found = new Map(
      runes.map(({ id, name, icon }) => [id, { id, name, imageUrl: this.urls.runeIcon(icon) }]),
    );
    return new Map(
      ids.map((id) => [
        id,
        found.get(id) ?? {
          id,
          name: null,
          imageUrl: null,
        },
      ]),
    );
  }
}
