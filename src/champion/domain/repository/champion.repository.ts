import type { ChampionTag } from '#champion/domain/enum/champion-tag.enum';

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

export interface ChampionCriteria {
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

export abstract class ChampionRepository {
  abstract matching(criteria: ChampionCriteria): Promise<ChampionPage>;
  abstract get(id: string): Promise<ChampionDetail | null>;
  abstract existsById(id: string): Promise<boolean>;
}
