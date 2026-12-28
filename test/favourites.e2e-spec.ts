import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { parseSyncEnv } from '#/config/env';
import { createTestApp } from '#test/support/app';
import { syncOutcome } from '#test/support/catalog';
import { authClient, tokensFrom } from '#test/support/auth';
import { FakeDataDragon } from '#test/support/data-dragon';
import { resetDatabase, withNewVersionAfterEachQuery } from '#test/support/database';

const PATH = '/api/v1/users/me/favourite-champions';

describe('Favourite champions', () => {
  const dataDragon = new FakeDataDragon();
  let app: NestExpressApplication;
  let database: DataSource;
  let baseUrl: string;
  let token: string;

  const signUp = async (username: string) => {
    const auth = authClient(app);
    await auth.register(`${username}@example.com`, username).expect(201);
    const response = await auth.login(`${username}@example.com`).expect(200);
    return tokensFrom(response).accessToken;
  };
  const list = (as: string, query = '') =>
    request(app.getHttpServer()).get(`${PATH}${query}`).set('Authorization', `Bearer ${as}`);
  const add = (as: string, id: string) =>
    request(app.getHttpServer()).put(`${PATH}/${id}`).set('Authorization', `Bearer ${as}`);
  const remove = (as: string, id: string) =>
    request(app.getHttpServer()).delete(`${PATH}/${id}`).set('Authorization', `Bearer ${as}`);
  const idsOf = async (as: string) => {
    const response = await list(as).expect(200);
    return (response.body as { items: { id: string }[] }).items.map(({ id }) => id);
  };

  beforeAll(async () => {
    baseUrl = await dataDragon.start();
    app = await createTestApp({ DATA_DRAGON_URL: baseUrl });
    database = app.get(DataSource);
  });

  beforeEach(async () => {
    await resetDatabase(database);
    const env = parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl });
    await expect(syncOutcome(env)).resolves.toMatchObject({ ok: true });
    token = await signUp('alice');
  });

  afterAll(async () => {
    await app.close();
    await dataDragon.stop();
  });

  it('adds, lists and removes, repeating each without error', async () => {
    await add(token, 'Ahri').expect(204);
    await add(token, 'Ahri').expect(204);

    const response = await list(token).expect(200);
    expect(response.body).toEqual({
      items: [
        {
          id: 'Ahri',
          name: 'Ahri',
          title: 'the Ahri',
          tags: ['Mage', 'Assassin'],
          imageUrl: `${baseUrl}/cdn/1.0.0/img/champion/Ahri.png`,
          portraitUrl: `${baseUrl}/cdn/img/champion/loading/Ahri_0.jpg`,
        },
      ],
      page: 1,
      pageSize: 20,
      total: 1,
    });

    await remove(token, 'Ahri').expect(204);
    await remove(token, 'Ahri').expect(204);
    await remove(token, '%00').expect(204);
    await expect(idsOf(token)).resolves.toEqual([]);
  });

  it('lists the most recent first, by id when added at once, one page at a time', async () => {
    await add(token, 'Ahri').expect(204);
    await add(token, 'MonkeyKing').expect(204);
    await add(token, 'Annie').expect(204);
    await expect(idsOf(token)).resolves.toEqual(['Annie', 'MonkeyKing', 'Ahri']);

    const second = await list(token, '?pageSize=2&page=2').expect(200);
    expect(second.body).toMatchObject({
      items: [{ id: 'Ahri' }],
      total: 3,
    });
    const beyond = await list(token, '?page=50').expect(200);
    expect(beyond.body).toMatchObject({
      items: [],
      total: 3,
    });

    await database.query(`UPDATE favourite_champions SET created_at = '2026-01-01'`);
    await expect(idsOf(token)).resolves.toEqual(['Ahri', 'Annie', 'MonkeyKing']);
  });

  it('builds image URLs with the version read along with the champions', async () => {
    await add(token, 'Ahri').expect(204);

    await withNewVersionAfterEachQuery(database, async () => {
      const response = await list(token).expect(200);

      expect(response.body).toMatchObject({
        items: [{ imageUrl: `${baseUrl}/cdn/9.9.9/img/champion/Ahri.png` }],
      });
    });
  });

  it('keeps one row after two simultaneous requests', async () => {
    const responses = await Promise.all([add(token, 'Ahri'), add(token, 'Ahri')]);

    expect(responses.map(({ status }) => status)).toEqual([204, 204]);
    await expect(database.query('SELECT 1 FROM favourite_champions')).resolves.toHaveLength(1);
  });

  it('never shows or removes the favourites of another user', async () => {
    const bob = await signUp('bob');
    await add(token, 'Ahri').expect(204);

    const others = await list(bob).expect(200);
    expect(others.body).toMatchObject({
      items: [],
      total: 0,
    });
    await remove(bob, 'Ahri').expect(204);

    await expect(idsOf(token)).resolves.toEqual(['Ahri']);
  });

  it.each(['Teemo', 'ahri', '%00'])('answers champion_not_found for %s', async (id) => {
    const response = await add(token, id)
      .expect(404)
      .expect('Content-Type', /application\/problem\+json/);

    expect(response.body).toMatchObject({ code: 'champion_not_found' });
  });

  it('answers unauthenticated when the user of the token is gone', async () => {
    await database.query('DELETE FROM users');

    const response = await add(token, 'Ahri').expect(401);

    expect(response.body).toMatchObject({ code: 'unauthenticated' });
  });

  it.each(['page=0', 'pageSize=101', 'userId=1'])('rejects ?%s', async (query) => {
    const response = await list(token, `?${query}`).expect(400);

    expect(response.body).toMatchObject({ code: 'validation_failed' });
  });

  it.each([
    ['get', PATH],
    ['put', `${PATH}/Ahri`],
    ['delete', `${PATH}/Ahri`],
  ] as const)('requires a token to %s %s', async (method, path) => {
    const response = await request(app.getHttpServer())[method](path).expect(401);

    expect(response.body).toMatchObject({ code: 'unauthenticated' });
  });
});
