import type { Champion } from '#champion/domain/entity/champion.entity';
import type { PublishedItem } from '#champion/domain/entity/item.entity';
import type { Rune } from '#champion/domain/entity/rune.entity';
import type { SummonerSpell } from '#champion/domain/entity/summoner-spell.entity';

export interface PublishedCatalog {
  readonly champions: Champion[];
  readonly items: PublishedItem[];
  readonly spells: SummonerSpell[];
  readonly runes: Rune[];
}

export abstract class PublishedCatalogRepository {
  abstract getLatestVersion(): Promise<string>;
  abstract getCatalog(version: string): Promise<PublishedCatalog>;
}
