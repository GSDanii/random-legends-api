import { ChampionNotFoundException } from '#shared/domain/exception/champion/champion-not-found.exception';
import { ChampionMockRepository } from '#test/mocks/champion/champion.mock-repository';
import { FavouriteChampionMockRepository } from '#test/mocks/champion/favourite-champion.mock-repository';
import { AddFavouriteChampionCommand } from './add-favourite-champion.command';
import { AddFavouriteChampionHandler } from './add-favourite-champion.handler';

const now = new Date('2026-01-01T00:00:00.000Z');

describe('AddFavouriteChampionHandler', () => {
  let champions: ChampionMockRepository;
  let favourites: FavouriteChampionMockRepository;
  let handler: AddFavouriteChampionHandler;

  const add = (championId: string) =>
    handler.handle(new AddFavouriteChampionCommand('user-1', championId));

  beforeAll(() => jest.useFakeTimers({ now }));
  afterAll(() => jest.useRealTimers());

  beforeEach(() => {
    champions = new ChampionMockRepository();
    champions.existsById.mockResolvedValue(true);
    favourites = new FavouriteChampionMockRepository();
    handler = new AddFavouriteChampionHandler(champions, favourites);
  });

  it('saves the favourite with the current time', async () => {
    await expect(add('Ahri')).resolves.toBeUndefined();

    expect(champions.existsById).toHaveBeenCalledWith('Ahri');
    expect(favourites.save).toHaveBeenCalledWith({
      userId: 'user-1',
      championId: 'Ahri',
      createdAt: now,
    });
  });

  it('does not find an unknown champion', async () => {
    champions.existsById.mockResolvedValue(false);

    await expect(add('Teemo')).rejects.toThrow(ChampionNotFoundException);
    expect(favourites.save).not.toHaveBeenCalled();
  });

  it('does not look up what cannot be an id', async () => {
    await expect(add('a\u0000b')).rejects.toThrow(ChampionNotFoundException);
    expect(champions.existsById).not.toHaveBeenCalled();
    expect(favourites.save).not.toHaveBeenCalled();
  });
});
