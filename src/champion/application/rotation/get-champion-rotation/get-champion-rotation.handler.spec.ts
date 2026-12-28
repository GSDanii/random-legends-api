import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { ChampionRotationMockRepository } from '#test/mocks/champion/champion-rotation.mock-repository';
import { GetChampionRotationHandler } from './get-champion-rotation.handler';

describe('GetChampionRotationHandler', () => {
  const annie = {
    id: 'Annie',
    name: 'Annie',
    title: 'the Dark Child',
    tags: [],
    imageUrl: 'a',
    portraitUrl: 'a',
  };
  const sona = {
    id: 'Sona',
    name: 'Sona',
    title: 'Maven',
    tags: [],
    imageUrl: 's',
    portraitUrl: 's',
  };
  let catalog: CatalogMockRepository;
  let handler: GetChampionRotationHandler;

  beforeEach(() => {
    const rotations = new ChampionRotationMockRepository();
    rotations.getCurrent.mockResolvedValue({
      championKeys: [1],
      newPlayerChampionKeys: [37],
    });
    catalog = new CatalogMockRepository();
    handler = new GetChampionRotationHandler(rotations, new CatalogGetter(catalog));
  });

  it('returns the champions of each list as the catalog knows them', async () => {
    catalog.getChampionsByKeys.mockImplementation((keys: number[]) =>
      Promise.resolve(new Map(keys.map((key) => [key, key === 1 ? annie : sona]))),
    );

    await expect(handler.handle()).resolves.toEqual({
      champions: [annie],
      newPlayerChampions: [sona],
    });
  });

  it('is not ready when the catalog knows none of them', async () => {
    catalog.getChampionsByKeys.mockResolvedValue(new Map());

    await expect(handler.handle()).rejects.toMatchObject({ code: 'catalog_not_ready' });
  });
});
