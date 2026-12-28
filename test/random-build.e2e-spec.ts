import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { z } from 'zod';
import { parseSyncEnv } from '../src/config/env';
import { syncCatalog } from '../src/modules/champions/sync-catalog';
import { createTestApp } from './support/app';
import { FakeDataDragon, item } from './support/data-dragon';

const itemShape = z.strictObject({
  id: z.number(),
  name: z.string(),
  gold: z.number(),
  imageUrl: z.string(),
});

const buildShape = z.strictObject({
  champion: z.strictObject({
    id: z.string(),
    name: z.string(),
    title: z.string(),
    tags: z.array(z.string()),
    imageUrl: z.string(),
  }),
  boots: itemShape,
  items: z.array(itemShape).length(5),
});

describe('Random build', () => {
  const dataDragon = new FakeDataDragon();
  let app: NestExpressApplication;
  let baseUrl: string;

  const get = (query = '') => request(app.getHttpServer()).get(`/api/v1/random-build${query}`);
  const sync = async () => {
    const env = parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl });
    await expect(syncCatalog(env)).resolves.toMatchObject({ ok: true });
  };

  beforeAll(async () => {
    baseUrl = await dataDragon.start();
    app = await createTestApp({ DATA_DRAGON_URL: baseUrl });
  });

  afterAll(async () => {
    await app.close();
    await dataDragon.stop();
  });

  it('is not ready before the first synchronisation', async () => {
    const response = await get()
      .expect(503)
      .expect('Content-Type', /application\/problem\+json/);

    expect(response.body).toMatchObject({ code: 'catalog_not_ready' });
  });

  describe('with a synced catalog', () => {
    beforeAll(async () => {
      dataDragon.data.items['3036'] = item('Dominik');
      await sync();
      // The next version retires one item.
      dataDragon.version = '1.1.0';
      delete dataDragon.data.items['3036'];
      await sync();
    });

    it('returns an uncached champion, boots and five items', async () => {
      const response = await get().expect(200).expect('Cache-Control', 'no-store');

      const build = buildShape.parse(response.body);
      expect(build.boots).toEqual({
        id: 3006,
        name: 'Greaves',
        gold: 3000,
        imageUrl: `${baseUrl}/cdn/1.1.0/img/item/3006.png`,
      });
      expect(build.champion.imageUrl).toBe(
        `${baseUrl}/cdn/1.1.0/img/champion/${build.champion.id}.png`,
      );
    });

    it('never repeats an item, uses a retired one or leaves the tag', async () => {
      for (let attempt = 0; attempt < 200; attempt += 1) {
        const response = await get('?tag=Mage').expect(200);
        const { champion, items } = buildShape.parse(response.body);

        expect(champion.tags).toContain('Mage');
        expect(items.map(({ id }) => id).sort()).toEqual([3031, 3032, 3033, 3034, 3035]);
      }
    });

    it('is not ready for a tag without champions', async () => {
      const response = await get('?tag=Marksman').expect(503);

      expect(response.body).toMatchObject({ code: 'catalog_not_ready' });
    });

    it.each(['tag=Jungler', 'tag=Mage&tag=Tank', 'seed=1'])('rejects ?%s', async (query) => {
      const response = await get(`?${query}`).expect(400);

      expect(response.body).toMatchObject({ code: 'validation_failed' });
    });
  });
});
