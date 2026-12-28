import type { ChampionTag } from '#/modules/champions/domain/champion';

export interface ChampionSummary {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly tags: string[];
  readonly imageUrl: string;
}

export interface ChampionDetail extends ChampionSummary {
  readonly lore: string;
  readonly resource: string;
  readonly difficulty: number;
  readonly allyTips: string[];
  readonly enemyTips: string[];
  readonly stats: Record<string, number>;
  readonly skins: { readonly num: number; readonly name: string; readonly splashUrl: string }[];
}

export interface ChampionFilter {
  readonly tag?: ChampionTag | undefined;
  /** Part of the name, case insensitive and taken literally. */
  readonly search?: string | undefined;
  readonly page: number;
  readonly pageSize: number;
}

export interface ChampionPage {
  readonly items: ChampionSummary[];
  readonly total: number;
}

export interface ChampionFinder {
  list(filter: ChampionFilter): Promise<ChampionPage>;
  findById(id: string): Promise<ChampionDetail | undefined>;
}
