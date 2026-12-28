import type { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import type { ChampionSummary } from './champion.repository';

export interface BuildItem {
  readonly id: number;
  readonly name: string;
  readonly gold: number;
  readonly imageUrl: string;
}

export interface BuildPool {
  readonly champions: readonly ChampionSummary[];
  readonly boots: readonly BuildItem[];
  readonly legendaries: readonly BuildItem[];
}

export interface CatalogEntry<TId> {
  readonly id: TId;
  readonly name: string;
  readonly imageUrl: string;
}

export interface CatalogDescription {
  readonly champions: ReadonlyMap<string, CatalogEntry<string>>;
  /** Includes the items no longer available, so what already uses them can still show them. */
  readonly items: ReadonlyMap<number, CatalogEntry<number>>;
}

export abstract class CatalogRepository {
  /** Null before the first synchronisation. */
  abstract getVersion(): Promise<string | null>;
  /** The champions, all or those with the tag, and the available items of one catalog version. */
  abstract getBuildPool(tag?: ChampionTag): Promise<BuildPool>;
  /** By Riot key and sorted by name. Unknown keys are left out. */
  abstract describeByKeys(keys: readonly number[]): Promise<ReadonlyMap<number, ChampionSummary>>;
  /** Unknown ids are left out. */
  abstract describe(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogDescription>;
}
