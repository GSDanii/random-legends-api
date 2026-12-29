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

export interface CatalogEntries {
  readonly champions: ReadonlyMap<string, CatalogEntry<string>>;
  readonly items: ReadonlyMap<number, CatalogEntry<number>>;
}

// For what a match used, which the catalogue may not know.
export interface CatalogPicture {
  readonly id: number;
  readonly name: string | null;
  readonly imageUrl: string | null;
}

export abstract class CatalogRepository {
  abstract getVersion(): Promise<string | null>;
  abstract hasSpellsAndRunes(): Promise<boolean>;
  abstract getBuildPool(tag?: ChampionTag): Promise<BuildPool>;
  abstract getChampionsByKeys(
    keys: readonly number[],
  ): Promise<ReadonlyMap<number, ChampionSummary>>;
  abstract getChampionsAndItems(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<CatalogEntries>;
  abstract getItemPictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>>;
  abstract getSpellPictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>>;
  abstract getRunePictures(ids: readonly number[]): Promise<ReadonlyMap<number, CatalogPicture>>;
}
