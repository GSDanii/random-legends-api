import type { FavouriteChampion } from '#champion/domain/entity/favourite-champion.entity';
import type { ChampionPage } from './champion.repository';

export interface FavouriteChampionCriteria {
  readonly userId: string;
  readonly page: number;
  readonly pageSize: number;
}

export abstract class FavouriteChampionRepository {
  /** Most recently added first. */
  abstract matching(criteria: FavouriteChampionCriteria): Promise<ChampionPage>;
  /** Keeps the existing one when the champion already is a favourite. */
  abstract save(favourite: FavouriteChampion): Promise<void>;
  abstract delete(userId: string, championId: string): Promise<void>;
}
