import { FavouriteChampionMockRepository } from '#test/mocks/champion/favourite-champion.mock-repository';
import { RemoveFavouriteChampionCommand } from './remove-favourite-champion.command';
import { RemoveFavouriteChampionHandler } from './remove-favourite-champion.handler';

describe('RemoveFavouriteChampionHandler', () => {
  let favourites: FavouriteChampionMockRepository;
  let handler: RemoveFavouriteChampionHandler;

  beforeEach(() => {
    favourites = new FavouriteChampionMockRepository();
    handler = new RemoveFavouriteChampionHandler(favourites);
  });

  it('removes the favourite of that user', async () => {
    await handler.handle(new RemoveFavouriteChampionCommand('user-1', 'Ahri'));

    expect(favourites.delete).toHaveBeenCalledWith('user-1', 'Ahri');
  });

  it('ignores an id that cannot exist', async () => {
    await handler.handle(new RemoveFavouriteChampionCommand('user-1', 'a\u0000b'));

    expect(favourites.delete).not.toHaveBeenCalled();
  });
});
