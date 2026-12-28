export type ItemKind = 'BOOTS' | 'LEGENDARY';

export interface Item {
  readonly id: number;
  readonly name: string;
  readonly gold: number;
  readonly kind: ItemKind;
}

/** An entry of the published item list, before knowing whether a build can use it. */
export interface PublishedItem {
  readonly id: number;
  readonly name: string;
  readonly gold: number;
  readonly tags: readonly string[];
  readonly buildsFrom: readonly number[];
  readonly buildsInto: readonly number[];
  readonly onSummonersRift: boolean;
  readonly purchasable: boolean;
  readonly inStore: boolean;
  readonly consumable: boolean;
  readonly restricted: boolean;
}

// Data Dragon repeats items for other game modes under ids from 10000 up. Riot does not document
// this: it is deduced from the data.
const FIRST_MODE_VARIANT_ID = 10_000;
const BASIC_BOOTS_ID = 1001;
const MIN_LEGENDARY_GOLD = 2000;

function itemKind(item: PublishedItem): ItemKind | undefined {
  const obtainable =
    item.id < FIRST_MODE_VARIANT_ID &&
    item.onSummonersRift &&
    item.purchasable &&
    item.inStore &&
    !item.consumable &&
    !item.restricted;
  if (!obtainable) return undefined;

  if (item.tags.includes('Boots')) {
    return item.buildsFrom.includes(BASIC_BOOTS_ID) ? 'BOOTS' : undefined;
  }
  return item.buildsInto.length === 0 && item.gold >= MIN_LEGENDARY_GOLD ? 'LEGENDARY' : undefined;
}

export function buildItems(published: readonly PublishedItem[]): Item[] {
  return published.flatMap((item) => {
    const kind = itemKind(item);
    return kind ? [{ id: item.id, name: item.name, gold: item.gold, kind }] : [];
  });
}
