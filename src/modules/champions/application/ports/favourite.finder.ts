import type { ChampionPage } from './champion.finder';

export interface FavouriteFilter {
  readonly userId: string;
  readonly page: number;
  readonly pageSize: number;
}

export interface FavouriteFinder {
  /** Most recently added first. */
  list(filter: FavouriteFilter): Promise<ChampionPage>;
}
