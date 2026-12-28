import { ItemKind } from '#champion/domain/enum/item-kind.enum';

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

export class Item {
  private constructor(
    readonly id: number,
    readonly name: string,
    readonly gold: number,
    readonly kind: ItemKind,
    /** False once Riot stops listing it. */
    readonly available: boolean,
  ) {}

  /** Null when no build can use the published entry. */
  static fromPublished(published: PublishedItem): Item | null {
    const kind = Item.classify(published);
    return kind ? new Item(published.id, published.name, published.gold, kind, true) : null;
  }

  private static classify(item: PublishedItem): ItemKind | null {
    const obtainable =
      item.id < FIRST_MODE_VARIANT_ID &&
      item.onSummonersRift &&
      item.purchasable &&
      item.inStore &&
      !item.consumable &&
      !item.restricted;
    if (!obtainable) return null;

    if (item.tags.includes('Boots')) {
      return item.buildsFrom.includes(BASIC_BOOTS_ID) ? ItemKind.Boots : null;
    }
    return item.buildsInto.length === 0 && item.gold >= MIN_LEGENDARY_GOLD
      ? ItemKind.Legendary
      : null;
  }
}
