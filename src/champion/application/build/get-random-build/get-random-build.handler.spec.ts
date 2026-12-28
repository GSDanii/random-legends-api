import { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import type { BuildItem } from '#champion/domain/repository/catalog.repository';
import type { ChampionSummary } from '#champion/domain/repository/champion.repository';
import { RandomBuildGenerator } from '#champion/domain/service/random-build-generator.service';
import { CatalogNotReadyException } from '#shared/domain/exception/champion/catalog-not-ready.exception';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { RandomNumberGeneratorMockService } from '#test/mocks/champion/random-number-generator.mock-service';
import { GetRandomBuildHandler } from './get-random-build.handler';
import { GetRandomBuildQuery } from './get-random-build.query';

const summary = (id: string): ChampionSummary => ({
  id,
  name: id,
  title: id,
  tags: ['Mage'],
  imageUrl: id,
  portraitUrl: id,
});
const item = (id: number): BuildItem => ({
  id,
  name: `Item ${id}`,
  gold: 3000,
  imageUrl: `${id}`,
});

const fullPool = {
  champions: [summary('Ahri'), summary('Annie')],
  boots: [item(1), item(2)],
  legendaries: [11, 12, 13, 14, 15, 16].map(item),
};

describe('GetRandomBuildHandler', () => {
  let catalog: CatalogMockRepository;
  let random: RandomNumberGeneratorMockService;
  let handler: GetRandomBuildHandler;

  beforeEach(() => {
    catalog = new CatalogMockRepository();
    catalog.getBuildPool.mockResolvedValue(fullPool);
    random = new RandomNumberGeneratorMockService();
    random.integerBelow.mockReturnValue(0);
    handler = new GetRandomBuildHandler(catalog, new RandomBuildGenerator(random));
  });

  it.each([
    ['first', () => 0, 'Ahri', 1, [11, 12, 13, 14, 15]],
    ['last', (max: number) => max - 1, 'Annie', 2, [16, 15, 14, 13, 12]],
  ])(
    'builds from what the random source picks, taking the %s candidate without repeats',
    async (_case, below, champion, boots, items) => {
      random.integerBelow.mockImplementation(below);

      const result = await handler.handle(new GetRandomBuildQuery());

      expect(result).toMatchObject({
        champion: { id: champion },
        boots: { id: boots },
      });
      expect(result.items.map(({ id }) => id)).toEqual(items);
    },
  );

  it('asks only for champions with the requested tag', async () => {
    await handler.handle(new GetRandomBuildQuery(ChampionTag.Tank));

    expect(catalog.getBuildPool).toHaveBeenCalledWith('Tank');
  });

  it.each([
    [
      'an empty catalog',
      {
        champions: [],
        boots: [],
        legendaries: [],
      },
    ],
    ['no champions', { ...fullPool, champions: [] }],
    ['no boots', { ...fullPool, boots: [] }],
    ['four legendary items', { ...fullPool, legendaries: fullPool.legendaries.slice(0, 4) }],
  ])('is not ready with %s', async (_case, pool) => {
    catalog.getBuildPool.mockResolvedValue(pool);

    await expect(handler.handle(new GetRandomBuildQuery())).rejects.toThrow(
      CatalogNotReadyException,
    );
  });
});
