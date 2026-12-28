import type { QueryHandler } from '#/building-blocks/application/query-handler';
import type { ChampionPage } from '#/modules/champions/application/ports/champion.finder';
import type {
  FavouriteFilter,
  FavouriteFinder,
} from '#/modules/champions/application/ports/favourite.finder';

export class ListFavouritesHandler implements QueryHandler<FavouriteFilter, ChampionPage> {
  constructor(private readonly favourites: FavouriteFinder) {}

  execute(filter: FavouriteFilter): Promise<ChampionPage> {
    return this.favourites.list(filter);
  }
}
