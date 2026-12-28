import { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import { ChampionMockRepository } from '#test/mocks/champion/champion.mock-repository';
import { SearchChampionsHandler } from './search-champions.handler';
import { SearchChampionsQuery } from './search-champions.query';

describe('SearchChampionsHandler', () => {
  it('returns the page matching the criteria', async () => {
    const page = {
      items: [],
      total: 0,
    };
    const champions = new ChampionMockRepository();
    champions.matching.mockResolvedValue(page);
    const handler = new SearchChampionsHandler(champions);
    const query = new SearchChampionsQuery(2, 10, ChampionTag.Mage, 'ah');

    await expect(handler.handle(query)).resolves.toBe(page);
    expect(champions.matching).toHaveBeenCalledWith({
      page: 2,
      pageSize: 10,
      tag: 'Mage',
      search: 'ah',
    });
  });
});
