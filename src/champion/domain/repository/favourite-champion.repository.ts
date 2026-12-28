import type { FavouriteChampion } from '#champion/domain/entity/favourite-champion.entity';
import type { ChampionPage } from './champion.repository';

export interface FavouriteChampionCriteria {
  readonly userId: string;
  readonly page: number;
  readonly pageSize: number;
}

export abstract class FavouriteChampionRepository {
  abstract matching(criteria: FavouriteChampionCriteria): Promise<ChampionPage>;
  abstract save(favourite: FavouriteChampion): Promise<void>;
  abstract delete(userId: string, championId: string): Promise<void>;
}
