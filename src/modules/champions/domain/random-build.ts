import type { RandomSource } from './random-source';

export const LEGENDARY_ITEMS_PER_BUILD = 5;

export interface BuildPool<TChampion, TItem> {
  readonly champions: readonly TChampion[];
  readonly boots: readonly TItem[];
  readonly legendaries: readonly TItem[];
}

export interface Build<TChampion, TItem> {
  readonly champion: TChampion;
  readonly boots: TItem;
  readonly items: TItem[];
}

/** Returns nothing when the pool cannot fill a build. */
export function randomBuild<TChampion, TItem>(
  pool: BuildPool<TChampion, TItem>,
  random: RandomSource,
): Build<TChampion, TItem> | undefined {
  const [champion] = pick(pool.champions, 1, random);
  const [boots] = pick(pool.boots, 1, random);
  const items = pick(pool.legendaries, LEGENDARY_ITEMS_PER_BUILD, random);
  if (!champion || !boots || items.length < LEGENDARY_ITEMS_PER_BUILD) return undefined;
  return { champion, boots, items };
}

// Each pick leaves the candidates, so none repeats.
function pick<T>(candidates: readonly T[], count: number, random: RandomSource): T[] {
  const remaining = [...candidates];
  const picked: T[] = [];
  while (picked.length < count && remaining.length > 0) {
    picked.push(...remaining.splice(random.below(remaining.length), 1));
  }
  return picked;
}
