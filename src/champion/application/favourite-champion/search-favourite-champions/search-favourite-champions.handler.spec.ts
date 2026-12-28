import { FavouriteChampionMockRepository } from '#test/mocks/champion/favourite-champion.mock-repository';
import { SearchFavouriteChampionsHandler } from './search-favourite-champions.handler';
import { SearchFavouriteChampionsQuery } from './search-favourite-champions.query';

describe('SearchFavouriteChampionsHandler', () => {
  it('returns the page of favourites of the user', async () => {
    const page = {
      items: [],
      total: 0,
    };
    const favourites = new FavouriteChampionMockRepository();
    favourites.matching.mockResolvedValue(page);
    const handler = new SearchFavouriteChampionsHandler(favourites);

    await expect(handler.handle(new SearchFavouriteChampionsQuery('user-1', 2, 10))).resolves.toBe(
      page,
    );
    expect(favourites.matching).toHaveBeenCalledWith({
      userId: 'user-1',
      page: 2,
      pageSize: 10,
    });
  });
});
