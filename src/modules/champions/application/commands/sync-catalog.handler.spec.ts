import type { UnitOfWork } from '../../../../building-blocks/application/unit-of-work';
import { err, ok } from '../../../../building-blocks/domain/result';
import { catalogSourceUnavailable } from '../../domain/errors';
import {
  champion,
  FakeCatalogSource,
  InMemoryCatalog,
  minimumItems,
  publishedItem,
} from '../../testing/fakes';
import { SyncCatalogHandler } from './sync-catalog.handler';

const now = new Date('2026-01-01T00:00:00.000Z');
const unitOfWork: UnitOfWork = { run: (work) => work() };

function setup() {
  const source = new FakeCatalogSource();
  const catalog = new InMemoryCatalog();
  const handler = new SyncCatalogHandler(source, catalog, unitOfWork, { now: () => now });
  return { source, catalog, handler };
}

describe('SyncCatalogHandler', () => {
  it('saves the champions and the items a build can use', async () => {
    const { source, catalog, handler } = setup();
    source.catalog = ok({
      champions: [champion],
      items: [
        ...minimumItems,
        publishedItem(10_000),
        publishedItem(4001, { onSummonersRift: false }),
        publishedItem(4002, { purchasable: false }),
        publishedItem(4003, { inStore: false }),
        publishedItem(4004, { consumable: true }),
        publishedItem(4005, { restricted: true }),
        publishedItem(4006, { buildsInto: [3031] }),
        publishedItem(4007, { gold: 1999 }),
        publishedItem(1001, { gold: 300, tags: ['Boots'] }),
        publishedItem(4008, { gold: 2000 }),
      ],
    });

    await expect(handler.execute()).resolves.toEqual(
      ok({ status: 'synced', version: '2.0.0', champions: 1, items: 7 }),
    );
    expect(catalog.saved).toMatchObject([{ version: '2.0.0', syncedAt: now }]);
    expect(catalog.saved[0]?.items.map(({ id, kind }) => [id, kind])).toEqual([
      [3006, 'BOOTS'],
      [3031, 'LEGENDARY'],
      [3032, 'LEGENDARY'],
      [3033, 'LEGENDARY'],
      [3034, 'LEGENDARY'],
      [3035, 'LEGENDARY'],
      [4008, 'LEGENDARY'],
    ]);
  });

  it('does not download a version it already has', async () => {
    const { source, catalog, handler } = setup();
    catalog.version = '2.0.0';

    await expect(handler.execute()).resolves.toEqual(ok({ status: 'unchanged', version: '2.0.0' }));
    expect(source.downloads).toBe(0);
    expect(catalog.saved).toEqual([]);
  });

  it('writes nothing when another synchronisation got there first', async () => {
    const { catalog, handler } = setup();
    catalog.versionCommittedByOthers = '2.0.0';

    await expect(handler.execute()).resolves.toEqual(ok({ status: 'unchanged', version: '2.0.0' }));
    expect(catalog.saved).toEqual([]);
  });

  it('does not overwrite a newer version saved during the download', async () => {
    const { catalog, handler } = setup();
    catalog.version = '1.0.0';
    catalog.versionCommittedByOthers = '3.0.0';

    await expect(handler.execute()).resolves.toEqual(ok({ status: 'unchanged', version: '3.0.0' }));
    expect(catalog.saved).toEqual([]);
    expect(catalog.version).toBe('3.0.0');
  });

  it.each([
    ['no champions', { champions: [], items: minimumItems }],
    ['no boots', { champions: [champion], items: minimumItems.slice(1) }],
    ['four legendary items', { champions: [champion], items: minimumItems.slice(0, 5) }],
  ])('rejects a catalog with %s', async (_case, published) => {
    const { source, catalog, handler } = setup();
    source.catalog = ok(published);

    await expect(handler.execute()).resolves.toMatchObject({
      ok: false,
      error: { code: 'catalog_incomplete' },
    });
    expect(catalog.saved).toEqual([]);
  });

  it.each(['version', 'catalog'] as const)('fails when the %s cannot be fetched', async (step) => {
    const { source, catalog, handler } = setup();
    const failure = err(catalogSourceUnavailable('timed out'));
    source[step] = failure;

    await expect(handler.execute()).resolves.toEqual(failure);
    expect(catalog.saved).toEqual([]);
  });
});
