import type { BuildItem, BuildPool } from '#champion/domain/repository/catalog.repository';
import type { ChampionSummary } from '#champion/domain/repository/champion.repository';
import type { RandomNumberGenerator } from './random-number-generator.service';

export const LEGENDARY_ITEMS_PER_BUILD = 5;

export interface Build {
  readonly champion: ChampionSummary;
  readonly boots: BuildItem;
  readonly items: BuildItem[];
}

export class RandomBuildGenerator {
  constructor(private readonly random: RandomNumberGenerator) {}

  /** Returns null when the pool cannot fill a build. */
  generate(pool: BuildPool): Build | null {
    const [champion] = this.pick(pool.champions, 1);
    const [boots] = this.pick(pool.boots, 1);
    const items = this.pick(pool.legendaries, LEGENDARY_ITEMS_PER_BUILD);
    if (!champion || !boots || items.length < LEGENDARY_ITEMS_PER_BUILD) return null;
    return { champion, boots, items };
  }

  // Each pick leaves the candidates, so none repeats.
  private pick<T>(candidates: readonly T[], count: number): T[] {
    const remaining = [...candidates];
    const picked: T[] = [];
    while (picked.length < count && remaining.length > 0) {
      picked.push(...remaining.splice(this.random.below(remaining.length), 1));
    }
    return picked;
  }
}
