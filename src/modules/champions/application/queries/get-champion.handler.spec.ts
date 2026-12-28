import { ChampionNotFoundError } from '#/modules/champions/domain/errors';
import type { ChampionFinder } from '#/modules/champions/application/ports/champion.finder';
import { GetChampionHandler } from './get-champion.handler';

function setup() {
  const asked: string[] = [];
  const finder: ChampionFinder = {
    list: () => Promise.resolve({ items: [], total: 0 }),
    findById: (id) => {
      asked.push(id);
      return Promise.resolve(undefined);
    },
  };
  return { asked, handler: new GetChampionHandler(finder) };
}

describe('GetChampionHandler', () => {
  it.each([
    ['Nobody', ['Nobody']],
    ['a\u0000b', []],
  ])('does not find %j, looking it up only if well formed', async (id, lookedUp) => {
    const { asked, handler } = setup();

    await expect(handler.execute({ id })).rejects.toThrow(ChampionNotFoundError);
    expect(asked).toEqual(lookedUp);
  });
});
