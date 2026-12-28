import type { ChampionTag } from '#/modules/champions/domain/champion';
import type { BuildPool } from '#/modules/champions/domain/random-build';
import type { ChampionSummary } from './champion.finder';

export interface BuildItem {
  readonly id: number;
  readonly name: string;
  readonly gold: number;
  readonly imageUrl: string;
}

export interface BuildPoolFinder {
  /** The champions, all or those with the tag, and the available items of one catalog version. */
  find(tag?: ChampionTag): Promise<BuildPool<ChampionSummary, BuildItem>>;
}
