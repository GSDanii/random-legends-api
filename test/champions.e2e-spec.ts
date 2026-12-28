import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createTestApp } from '#test/support/app';
import { syncOutcome } from '#test/support/catalog';
import { FakeDataDragon } from '#test/support/data-dragon';
import { withNewVersionAfterEachQuery } from '#test/support/database';
import { parseSyncEnv } from '#/config/env';

describe('Champions', () => {
  const dataDragon = new FakeDataDragon();
  let app: NestExpressApplication;
  let baseUrl: string;

  const get = (path: string) => request(app.getHttpServer()).get(`/api/v1/champions${path}`);
  const namesFor = async (query: string) => {
    const response = await get(query).expect(200);
    const { items } = response.body as { items: { name: string }[] };
    return items.map((champion) => champion.name);
  };

  beforeAll(async () => {
    baseUrl = await dataDragon.start();
    app = await createTestApp({ DATA_DRAGON_URL: baseUrl });
  });

  afterAll(async () => {
    await app.close();
    await dataDragon.stop();
  });

  it('answers an empty list before the first synchronisation', async () => {
    const response = await get('').expect(200);

    expect(response.body).toEqual({
      items: [],
      page: 1,
      pageSize: 20,
      total: 0,
    });
    await get('/Ahri').expect(404);
  });

  describe('with a synced catalog', () => {
    beforeAll(async () => {
      const env = parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl });
      await expect(syncOutcome(env)).resolves.toMatchObject({ ok: true });
    });

    it('lists summaries sorted by name', async () => {
      const response = await get('').expect(200);

      expect(response.body).toMatchObject({
        page: 1,
        pageSize: 20,
        total: 4,
      });
      expect((response.body as { items: object[] }).items[0]).toEqual({
        id: 'Ahri',
        name: 'Ahri',
        title: 'the Ahri',
        tags: ['Mage', 'Assassin'],
        imageUrl: `${baseUrl}/cdn/1.0.0/img/champion/Ahri.png`,
        portraitUrl: `${baseUrl}/cdn/img/champion/loading/Ahri_0.jpg`,
      });
      expect(await namesFor('')).toEqual(['Ahri', 'Annie', 'Sona', 'Wukong']);
    });

    it.each([
      ['?tag=Mage', ['Ahri', 'Annie']],
      ['?tag=Marksman', []],
      ['?search=WUK', ['Wukong']],
      ['?search=a&tag=Mage', ['Ahri', 'Annie']],
      ['?search=', ['Ahri', 'Annie', 'Sona', 'Wukong']],
      ['?search=%25', []],
      ['?search=_', []],
      ['?search=%5C', []],
      ['?search=%5CAhri', []],
      ['?search=wuk&tag=Mage', []],
      ['?pageSize=2&page=2', ['Sona', 'Wukong']],
      ['?page=50', []],
    ])('filters with %s', async (query, names) => {
      expect(await namesFor(query)).toEqual(names);
    });

    it('counts every match, not only the page', async () => {
      const response = await get('?tag=Mage&pageSize=1&page=3').expect(200);

      expect(response.body).toEqual({
        items: [],
        page: 3,
        pageSize: 1,
        total: 2,
      });
    });

    it.each([
      'tag=Jungler',
      'tag=Mage&tag=Tank',
      'page=0',
      'page=abc',
      'pageSize=101',
      `search=${'a'.repeat(51)}`,
      'search=%00',
      'sort=name',
    ])('rejects ?%s', async (query) => {
      const response = await get(`?${query}`)
        .expect(400)
        .expect('Content-Type', /application\/problem\+json/);

      expect(response.body).toMatchObject({ code: 'validation_failed' });
    });

    it.each(['?tag=Mage&search=a', '/Ahri'])('reads %s with two queries', async (path) => {
      const logQuery = jest.spyOn(app.get(DataSource).logger, 'logQuery');

      await get(path).expect(200);

      expect(logQuery).toHaveBeenCalledTimes(2);
      logQuery.mockRestore();
    });

    it('builds image URLs with the version read along with the champions', async () => {
      await withNewVersionAfterEachQuery(app.get(DataSource), async () => {
        const response = await get('?search=Ahri').expect(200);

        expect(response.body).toMatchObject({
          items: [{ imageUrl: `${baseUrl}/cdn/9.9.9/img/champion/Ahri.png` }],
        });
      });
    });

    it('returns a champion with its skins, tips and stats', async () => {
      const response = await get('/Ahri').expect(200);

      expect(response.body).toEqual({
        id: 'Ahri',
        name: 'Ahri',
        title: 'the Ahri',
        tags: ['Mage', 'Assassin'],
        imageUrl: `${baseUrl}/cdn/1.0.0/img/champion/Ahri.png`,
        portraitUrl: `${baseUrl}/cdn/img/champion/loading/Ahri_0.jpg`,
        lore: 'Lore of Ahri',
        resource: 'Mana',
        difficulty: 5,
        allyTips: ['Stay close'],
        enemyTips: [],
        stats: {
          hp: 600,
          attackspeed: 0.651,
        },
        skins: [
          {
            num: 0,
            name: 'default',
            splashUrl: `${baseUrl}/cdn/img/champion/splash/Ahri_0.jpg`,
          },
          {
            num: 1,
            name: 'Dynasty Ahri',
            splashUrl: `${baseUrl}/cdn/img/champion/splash/Ahri_1.jpg`,
          },
        ],
      });
    });

    it.each(['/Teemo', '/ahri', '/%00'])('answers %s with champion_not_found', async (path) => {
      const response = await get(path)
        .expect(404)
        .expect('Content-Type', /application\/problem\+json/);

      expect(response.body).toMatchObject({ code: 'champion_not_found' });
    });
  });
});
