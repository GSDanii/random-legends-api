import type { NestExpressApplication } from '@nestjs/platform-express';
import { DataSource } from 'typeorm';
import { parseSyncEnv } from '#/config/env';
import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { createTestApp } from '#test/support/app';
import { syncOutcome } from '#test/support/catalog';
import { FakeDataDragon, item } from '#test/support/data-dragon';
import { resetDatabase } from '#test/support/database';

describe('Catalog synchronisation', () => {
  const dataDragon = new FakeDataDragon();
  let app: NestExpressApplication;
  let database: DataSource;
  let baseUrl: string;

  const sync = () => syncOutcome(parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl }));

  // xmin changes whenever a row is written, so equal snapshots mean nothing was touched.
  const snapshot = () =>
    Promise.all(
      ['champions', 'champion_skins', 'items', 'catalog_sync', 'summoner_spells', 'runes'].map(
        (table) =>
          database.query<object[]>(
            `SELECT xmin::text AS written_by, t.* FROM ${table} t ORDER BY t::text`,
          ),
      ),
    );

  beforeAll(async () => {
    baseUrl = await dataDragon.start();
    app = await createTestApp();
    database = app.get(DataSource);
  });

  beforeEach(async () => {
    dataDragon.reset();
    await resetDatabase(database);
  });

  afterAll(async () => {
    await app.close();
    await dataDragon.stop();
  });

  it('stores champions, skins and usable items', async () => {
    await expect(sync()).resolves.toEqual({
      ok: true,
      value: {
        status: 'synced',
        version: '1.0.0',
        champions: 4,
        items: 6,
      },
    });

    const [champions, skins, items] = await snapshot();
    expect([champions?.length, skins?.length, items?.length]).toEqual([4, 5, 6]);
  });

  it('stores every spell, the runes and their styles', async () => {
    await sync();

    await expect(database.query('SELECT id FROM summoner_spells ORDER BY id')).resolves.toEqual([
      { id: 4 },
      { id: 21 },
      { id: 2201 },
    ]);
    await expect(database.query('SELECT id FROM runes ORDER BY id')).resolves.toEqual([
      { id: 8100 },
      { id: 8112 },
      { id: 8139 },
    ]);
  });

  it('fills in missing spells and runes without a new version', async () => {
    await sync();
    await database.query('TRUNCATE summoner_spells, runes');

    await expect(sync()).resolves.toMatchObject({
      ok: true,
      value: {
        status: 'synced',
        version: '1.0.0',
      },
    });
    await expect(database.query('SELECT id FROM summoner_spells')).resolves.toHaveLength(3);
    await expect(database.query('SELECT id FROM runes')).resolves.toHaveLength(3);
  });

  it('keeps the spells and runes a new version no longer has', async () => {
    await sync();
    dataDragon.version = '1.1.0';
    delete dataDragon.data.spells['SummonerBarrier_Jade'];
    dataDragon.data.runeStyles[0]?.slots.pop();

    await expect(sync()).resolves.toMatchObject({ ok: true });

    await expect(database.query('SELECT id FROM summoner_spells')).resolves.toHaveLength(3);
    await expect(database.query('SELECT id FROM runes')).resolves.toHaveLength(3);
  });

  it('describes the spells and runes it is asked for, known or not', async () => {
    await sync();
    const catalog = app.get(CatalogGetter);

    await expect(catalog.getSpellPictures([4, 999])).resolves.toEqual(
      new Map([
        [
          4,
          {
            id: 4,
            name: 'Flash',
            imageUrl: `${process.env.DATA_DRAGON_URL}/cdn/1.0.0/img/spell/SummonerFlash.png`,
          },
        ],
        [
          999,
          {
            id: 999,
            name: null,
            imageUrl: null,
          },
        ],
      ]),
    );
    await expect(catalog.getRunePictures([8100, 999])).resolves.toEqual(
      new Map([
        [
          8100,
          {
            id: 8100,
            name: 'Domination',
            imageUrl: `${process.env.DATA_DRAGON_URL}/cdn/img/perk-images/Styles/7200_Domination.png`,
          },
        ],
        [
          999,
          {
            id: 999,
            name: null,
            imageUrl: null,
          },
        ],
      ]),
    );
  });

  it('writes and downloads nothing for a version it already has', async () => {
    await sync();
    const before = await snapshot();
    dataDragon.requests.length = 0;

    await expect(sync()).resolves.toMatchObject({
      ok: true,
      value: { status: 'unchanged' },
    });
    expect(await snapshot()).toEqual(before);
    expect(dataDragon.requests).toEqual(['/api/versions.json']);
  });

  it('keeps removed champions and retires removed items on a new version', async () => {
    await sync();
    dataDragon.version = '1.1.0';
    delete dataDragon.data.champions['Annie'];
    delete dataDragon.data.items['3035'];
    dataDragon.data.items['3036'] = item('Dominik');

    await expect(sync()).resolves.toMatchObject({
      ok: true,
      value: { version: '1.1.0' },
    });

    await expect(database.query('SELECT id FROM champions ORDER BY id')).resolves.toHaveLength(4);
    await expect(
      database.query('SELECT id, available FROM items WHERE id IN (3035, 3036) ORDER BY id'),
    ).resolves.toEqual([
      {
        id: 3035,
        available: false,
      },
      {
        id: 3036,
        available: true,
      },
    ]);
  });

  it.each([
    ['an error status', () => (dataDragon.failing = true)],
    ['an unexpected format', () => (dataDragon.data.champions['Annie'] = { id: 'Annie' })],
    ['too few legendary items', () => delete dataDragon.data.items['3035']],
    ['no runes', () => (dataDragon.data.runeStyles = [])],
  ])('keeps the previous catalog after %s', async (_case, breakSource) => {
    await sync();
    const before = await snapshot();
    dataDragon.version = '1.1.0';
    breakSource();

    await expect(sync()).resolves.toMatchObject({ ok: false });
    expect(await snapshot()).toEqual(before);
  });

  it('keeps a body that is not JSON out of its error', async () => {
    dataDragon.garbled = '<html>internal page</html>';

    const outcome = await sync();

    expect(!outcome.ok && outcome.error.message).toBe(
      `Data Dragon is not usable: ${baseUrl}/api/versions.json answered a body that is not JSON`,
    );
  });

  it('gives up on an answer that never ends', async () => {
    dataDragon.dripping = true;
    const soon = AbortSignal.timeout(300);
    const timeout = jest.spyOn(AbortSignal, 'timeout').mockReturnValue(soon);

    const outcome = await sync();

    expect(outcome).toMatchObject({
      ok: false,
      error: { code: 'catalog_source_unavailable' },
    });
    expect(timeout).toHaveBeenCalledWith(15_000);
    timeout.mockRestore();
  });

  it('rolls back everything when a write fails halfway', async () => {
    await sync();
    const before = await snapshot();
    dataDragon.version = '1.1.0';
    dataDragon.data.items['3031'] = item('Edge', {
      gold: {
        total: 3_000_000_000,
        purchasable: true,
      },
    });

    await expect(sync()).rejects.toThrow('out of range');
    expect(await snapshot()).toEqual(before);
  });

  it('does not overwrite a newer version saved during the download', async () => {
    await sync();
    dataDragon.version = '1.1.0';
    dataDragon.whileDownloading = async () => {
      await database.query(`UPDATE catalog_sync SET version = '3.0.0'`);
    };

    await expect(sync()).resolves.toEqual({
      ok: true,
      value: {
        status: 'unchanged',
        version: '3.0.0',
      },
    });
    await expect(database.query('SELECT version FROM catalog_sync')).resolves.toEqual([
      { version: '3.0.0' },
    ]);
  });

  it('lets only one of two simultaneous synchronisations write', async () => {
    dataDragon.holdUntil = 2;

    const results = await Promise.all([sync(), sync()]);

    expect(results.map((result) => result.ok && result.value.status).sort()).toEqual([
      'synced',
      'unchanged',
    ]);
    const [champions, skins] = await snapshot();
    expect([champions?.length, skins?.length]).toEqual([4, 5]);
  });
});
