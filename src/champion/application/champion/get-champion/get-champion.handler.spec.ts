import { ChampionGetter } from '#champion/domain/service/champion-getter.service';
import { ChampionNotFoundException } from '#shared/domain/exception/champion/champion-not-found.exception';
import { ChampionMockRepository } from '#test/mocks/champion/champion.mock-repository';
import { GetChampionHandler } from './get-champion.handler';
import { GetChampionQuery } from './get-champion.query';

describe('GetChampionHandler', () => {
  let champions: ChampionMockRepository;
  let handler: GetChampionHandler;

  beforeEach(() => {
    champions = new ChampionMockRepository();
    champions.get.mockResolvedValue(null);
    handler = new GetChampionHandler(new ChampionGetter(champions));
  });

  it('returns the champion', async () => {
    const champion = { id: 'Ahri' };
    champions.get.mockResolvedValue(champion);

    await expect(handler.handle(new GetChampionQuery('Ahri'))).resolves.toBe(champion);
    expect(champions.get).toHaveBeenCalledWith('Ahri');
  });

  it('does not find an unknown champion', async () => {
    await expect(handler.handle(new GetChampionQuery('Nobody'))).rejects.toThrow(
      ChampionNotFoundException,
    );
    expect(champions.get).toHaveBeenCalledWith('Nobody');
  });

  it('does not look up what cannot be an id', async () => {
    await expect(handler.handle(new GetChampionQuery('a\u0000b'))).rejects.toThrow(
      ChampionNotFoundException,
    );
    expect(champions.get).not.toHaveBeenCalled();
  });
});
