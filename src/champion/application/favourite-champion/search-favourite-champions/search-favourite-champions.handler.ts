import type { ChampionPage } from '#champion/domain/repository/champion.repository';
import type { FavouriteChampionRepository } from '#champion/domain/repository/favourite-champion.repository';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { SearchFavouriteChampionsQuery } from './search-favourite-champions.query';

export class SearchFavouriteChampionsHandler implements QueryHandler<
  SearchFavouriteChampionsQuery,
  ChampionPage
> {
  constructor(private readonly favourites: FavouriteChampionRepository) {}

  handle(query: SearchFavouriteChampionsQuery): Promise<ChampionPage> {
    return this.favourites.matching(query);
  }
}
