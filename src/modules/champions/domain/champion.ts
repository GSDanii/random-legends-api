export const CHAMPION_TAGS = [
  'Assassin',
  'Fighter',
  'Mage',
  'Marksman',
  'Support',
  'Tank',
] as const;

export type ChampionTag = (typeof CHAMPION_TAGS)[number];

// Anything else cannot be an id, and PostgreSQL rejects some characters outright.
export const isChampionId = (value: string): boolean => /^[A-Za-z0-9]+$/.test(value);

/** Reference data published by Riot, so it has no behaviour of its own. */
export interface Champion {
  readonly id: string;
  readonly riotKey: number;
  readonly name: string;
  readonly title: string;
  readonly lore: string;
  readonly resource: string;
  readonly difficulty: number;
  readonly tags: string[];
  readonly allyTips: string[];
  readonly enemyTips: string[];
  readonly stats: Record<string, number>;
  readonly skins: { readonly num: number; readonly name: string }[];
}
