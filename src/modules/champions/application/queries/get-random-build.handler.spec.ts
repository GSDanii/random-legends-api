import type { ChampionTag } from '#/modules/champions/domain/champion';
import { CatalogNotReadyError } from '#/modules/champions/domain/errors';
import type { RandomSource } from '#/modules/champions/domain/random-source';
import type {
  BuildItem,
  BuildPoolFinder,
} from '#/modules/champions/application/ports/build-pool.finder';
import type { ChampionSummary } from '#/modules/champions/application/ports/champion.finder';
import { GetRandomBuildHandler } from './get-random-build.handler';

const summary = (id: string): ChampionSummary => ({
  id,
  name: id,
  title: id,
  tags: ['Mage'],
  imageUrl: id,
});
const item = (id: number): BuildItem => ({ id, name: `Item ${id}`, gold: 3000, imageUrl: `${id}` });

const fullPool = {
  champions: [summary('Ahri'), summary('Annie')],
  boots: [item(1), item(2)],
  legendaries: [11, 12, 13, 14, 15, 16].map(item),
};

const first: RandomSource = { below: () => 0 };
const last: RandomSource = { below: (max) => max - 1 };

function setup(random: RandomSource, pool = fullPool) {
  const asked: (ChampionTag | undefined)[] = [];
  const finder: BuildPoolFinder = {
    find: (tag) => {
      asked.push(tag);
      return Promise.resolve(pool);
    },
  };
  return { asked, handler: new GetRandomBuildHandler(finder, random) };
}

describe('GetRandomBuildHandler', () => {
  it.each([
    ['first', first, 'Ahri', 1, [11, 12, 13, 14, 15]],
    ['last', last, 'Annie', 2, [16, 15, 14, 13, 12]],
  ])(
    'builds from what the random source picks, taking the %s candidate without repeats',
    async (_case, random, champion, boots, items) => {
      const result = await setup(random).handler.execute({});

      expect(result).toMatchObject({ champion: { id: champion }, boots: { id: boots } });
      expect(result.items.map(({ id }) => id)).toEqual(items);
    },
  );

  it('asks only for champions with the requested tag', async () => {
    const { asked, handler } = setup(first);

    await handler.execute({ tag: 'Tank' });

    expect(asked).toEqual(['Tank']);
  });

  it.each([
    ['an empty catalog', { champions: [], boots: [], legendaries: [] }],
    ['no champions', { ...fullPool, champions: [] }],
    ['no boots', { ...fullPool, boots: [] }],
    ['four legendary items', { ...fullPool, legendaries: fullPool.legendaries.slice(0, 4) }],
  ])('is not ready with %s', async (_case, pool) => {
    await expect(setup(first, pool).handler.execute({})).rejects.toThrow(CatalogNotReadyError);
  });
});
