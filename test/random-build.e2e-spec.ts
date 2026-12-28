import type { NestExpressApplication } from '@nestjs/platform-express';
import Joi from 'joi';
import request from 'supertest';
import { parseSyncEnv } from '#/config/env';
import { createTestApp } from '#test/support/app';
import { syncOutcome } from '#test/support/catalog';
import { FakeDataDragon, item } from '#test/support/data-dragon';

interface BuildItem {
  id: number;
  name: string;
  gold: number;
  imageUrl: string;
}

interface Build {
  champion: {
    id: string;
    name: string;
    title: string;
    tags: string[];
    imageUrl: string;
    portraitUrl: string;
  };
  boots: BuildItem;
  items: BuildItem[];
}

const itemShape = Joi.object<BuildItem, true>({
  id: Joi.number(),
  name: Joi.string(),
  gold: Joi.number(),
  imageUrl: Joi.string(),
});

const buildShape = Joi.object<Build, true>({
  champion: Joi.object<Build['champion'], true>({
    id: Joi.string(),
    name: Joi.string(),
    title: Joi.string(),
    tags: Joi.array().items(Joi.string()),
    imageUrl: Joi.string(),
    portraitUrl: Joi.string(),
  }),
  boots: itemShape,
  items: Joi.array().items(itemShape).length(5),
}).prefs({
  presence: 'required',
  convert: false,
});

const buildFrom = ({ body }: request.Response): Build => Joi.attempt(body, buildShape.required());

describe('Random build', () => {
  const dataDragon = new FakeDataDragon();
  let app: NestExpressApplication;
  let baseUrl: string;

  const get = (query = '') => request(app.getHttpServer()).get(`/api/v1/random-build${query}`);
  const sync = async () => {
    const env = parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl });
    await expect(syncOutcome(env)).resolves.toMatchObject({ ok: true });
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
      dataDragon.version = '1.1.0';
      delete dataDragon.data.items['3036'];
      await sync();
    });

    it('returns an uncached champion, boots and five items', async () => {
      const response = await get().expect(200).expect('Cache-Control', 'no-store');

      const build = buildFrom(response);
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
        const { champion, items } = buildFrom(response);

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
