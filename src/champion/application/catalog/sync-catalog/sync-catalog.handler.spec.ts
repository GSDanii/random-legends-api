import { CatalogIncompleteException } from '#shared/domain/exception/champion/catalog-incomplete.exception';
import { DataDragonUnavailableException } from '#shared/domain/exception/champion/data-dragon-unavailable.exception';
import { getAChampion, getAPublishedItem, getMinimumItems } from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { PublishedCatalogMockRepository } from '#test/mocks/champion/published-catalog.mock-repository';
import { SaveCatalogMockTransactionalService } from '#test/mocks/champion/save-catalog.mock-transactional-service';
import { SyncCatalogHandler } from './sync-catalog.handler';

const now = new Date('2026-01-01T00:00:00.000Z');
const champion = getAChampion();
const items = getMinimumItems();

describe('SyncCatalogHandler', () => {
  let published: PublishedCatalogMockRepository;
  let catalog: CatalogMockRepository;
  let saveCatalog: SaveCatalogMockTransactionalService;
  let handler: SyncCatalogHandler;

  beforeAll(() => jest.useFakeTimers({ now }));
  afterAll(() => jest.useRealTimers());

  beforeEach(() => {
    published = new PublishedCatalogMockRepository();
    published.getLatestVersion.mockResolvedValue('2.0.0');
    published.getCatalog.mockResolvedValue({ champions: [champion], items });
    catalog = new CatalogMockRepository();
    catalog.getVersion.mockResolvedValue(null);
    saveCatalog = new SaveCatalogMockTransactionalService();
    saveCatalog.execute.mockResolvedValue(null);
    handler = new SyncCatalogHandler(published, catalog, saveCatalog);
  });

  it('saves the champions and the items a build can use', async () => {
    published.getCatalog.mockResolvedValue({
      champions: [champion],
      items: [
        ...items,
        getAPublishedItem(10_000),
        getAPublishedItem(4001, { onSummonersRift: false }),
        getAPublishedItem(4002, { purchasable: false }),
        getAPublishedItem(4003, { inStore: false }),
        getAPublishedItem(4004, { consumable: true }),
        getAPublishedItem(4005, { restricted: true }),
        getAPublishedItem(4006, { buildsInto: [3031] }),
        getAPublishedItem(4007, { gold: 1999 }),
        getAPublishedItem(1001, {
          gold: 300,
          tags: ['Boots'],
        }),
        getAPublishedItem(4008, { gold: 2000 }),
      ],
    });
    const usable = [3031, 3032, 3033, 3034, 3035, 4008].map((id) => ({ id, kind: 'LEGENDARY' }));

    await expect(handler.handle()).resolves.toEqual({
      status: 'synced',
      version: '2.0.0',
      champions: 1,
      items: 7,
    });
    expect(published.getCatalog).toHaveBeenCalledWith('2.0.0');
    expect(saveCatalog.execute).toHaveBeenCalledWith(
      {
        sync: {
          id: true,
          version: '2.0.0',
          syncedAt: now,
        },
        champions: [champion],
        items: [
          {
            id: 3006,
            kind: 'BOOTS',
          },
          ...usable,
        ].map((item) => expect.objectContaining(item) as object),
      },
      null,
    );
  });

  it('does not download a version it already has', async () => {
    catalog.getVersion.mockResolvedValue('2.0.0');

    await expect(handler.handle()).resolves.toEqual({
      status: 'unchanged',
      version: '2.0.0',
    });
    expect(published.getCatalog).not.toHaveBeenCalled();
    expect(saveCatalog.execute).not.toHaveBeenCalled();
  });

  it('reports the version another synchronisation saved first', async () => {
    catalog.getVersion.mockResolvedValue('1.0.0');
    saveCatalog.execute.mockResolvedValue('3.0.0');

    await expect(handler.handle()).resolves.toEqual({
      status: 'unchanged',
      version: '3.0.0',
    });
    expect(saveCatalog.execute).toHaveBeenCalledWith(expect.anything(), '1.0.0');
  });

  it.each([
    ['no champions', { champions: [], items }],
    [
      'no boots',
      {
        champions: [champion],
        items: items.slice(1),
      },
    ],
    [
      'four legendary items',
      {
        champions: [champion],
        items: items.slice(0, 5),
      },
    ],
  ])('rejects a catalog with %s', async (_case, incomplete) => {
    published.getCatalog.mockResolvedValue(incomplete);

    await expect(handler.handle()).rejects.toThrow(CatalogIncompleteException);
    expect(saveCatalog.execute).not.toHaveBeenCalled();
  });

  it.each(['getLatestVersion', 'getCatalog'] as const)(
    'saves nothing when %s fails',
    async (step) => {
      const failure = new DataDragonUnavailableException('timed out');
      published[step].mockRejectedValue(failure);

      await expect(handler.handle()).rejects.toBe(failure);
      expect(saveCatalog.execute).not.toHaveBeenCalled();
    },
  );
});
