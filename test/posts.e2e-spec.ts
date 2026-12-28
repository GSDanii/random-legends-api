import { Logger } from '@nestjs/common';
import { ModulesContainer } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { parseSyncEnv } from '#/config/env';
import { syncCatalog } from '#/commands/champion/sync-catalog';
import { createTestApp } from '#test/support/app';
import { signUp } from '#test/support/auth';
import { FakeDataDragon } from '#test/support/data-dragon';
import { resetDatabase, whileBeingDeleted } from '#test/support/database';

const PATH = '/api/v1/posts';
const BUILD = {
  championId: 'Ahri',
  itemIds: [3032, 3006, 3031],
};
const CONTENT = {
  title: 'Mid lane',
  body: 'Farm and roam.',
};
const MISSING_ID = '11111111-1111-4111-8111-111111111111';

interface PostBody {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}
interface PageBody {
  items: PostBody[];
  nextCursor: string | null;
}

const postId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const cursorFor = (payload: object | string) =>
  Buffer.from(JSON.stringify(payload)).toString('base64url');
const validCursor = {
  list: 'posts',
  createdAt: '2026-01-01T00:00:00.000Z',
  id: MISSING_ID,
};

describe('Posts', () => {
  const dataDragon = new FakeDataDragon();
  let app: NestExpressApplication;
  let database: DataSource;
  let baseUrl: string;
  let alice: string;
  let bob: string;
  let admin: string;
  let aliceId: string;

  const server = () => request(app.getHttpServer());
  const list = (query = '') => server().get(`${PATH}${query}`);
  const get = (id: string) => server().get(`${PATH}/${id}`);
  const create = (as: string, body: object) =>
    server().post(PATH).set('Authorization', `Bearer ${as}`).send(body);
  const update = (as: string, id: string, body: object) =>
    server().put(`${PATH}/${id}`).set('Authorization', `Bearer ${as}`).send(body);
  const remove = (as: string, id: string) =>
    server().delete(`${PATH}/${id}`).set('Authorization', `Bearer ${as}`);
  const read = async (id: string) => (await get(id).expect(200)).body as PostBody;
  const created = async (as: string, body: object = CONTENT) => {
    const response = await create(as, body).expect(201);
    return read((response.body as { id: string }).id);
  };
  const page = async (query = '') => (await list(query).expect(200)).body as PageBody;
  const idsOf = async (query = '') => (await page(query)).items.map(({ id }) => id);
  const count = async (table: string) => {
    const [row] = await database.query<{ total: number }[]>(
      `SELECT count(*)::int AS total FROM ${table}`,
    );
    return row?.total;
  };

  const insert = (n: number, createdAt: string, championId: string | null = null) =>
    database.query(
      `INSERT INTO posts (id, author_id, title, body, champion_id, created_at, updated_at)
       VALUES ($1, $2, 'Title', 'Body', $3, $4, $4)`,
      [postId(n), aliceId, championId, createdAt],
    );
  const comment = (post: string, n: number) =>
    database.query(
      `INSERT INTO comments (id, post_id, author_id, body, created_at)
       VALUES ($1, $2, $3, 'Nice', now())`,
      [postId(9000 + n), post, aliceId],
    );

  const whileItemCannotBeSaved = async (itemId: number, work: () => Promise<void>) => {
    await database.query(
      `ALTER TABLE post_items ADD CONSTRAINT refuses_item CHECK (item_id <> ${itemId})`,
    );
    try {
      await work();
    } finally {
      await database.query('ALTER TABLE post_items DROP CONSTRAINT refuses_item');
    }
  };

  const walk = async (
    query: string,
    between: () => Promise<object | void> = () => Promise.resolve(),
  ) => {
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const body: PageBody = await page(`?${query}${cursor ? `&cursor=${cursor}` : ''}`);
      seen.push(...body.items.map(({ id }) => id));
      if (!cursor) await between();
      cursor = body.nextCursor;
    } while (cursor && seen.length < 100);
    return seen;
  };

  beforeAll(async () => {
    baseUrl = await dataDragon.start();
    app = await createTestApp({ DATA_DRAGON_URL: baseUrl });
    database = app.get(DataSource);
  });

  beforeEach(async () => {
    await resetDatabase(database);
    await syncCatalog(parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl }));
    alice = (await signUp(app, 'alice')).accessToken;
    bob = (await signUp(app, 'bob')).accessToken;
    admin = (await signUp(app, 'root', 'ADMIN')).accessToken;
    const [user] = await database.query<{ id: string }[]>(
      `SELECT id FROM users WHERE username = 'alice'`,
    );
    aliceId = user?.id ?? '';
  });

  afterAll(async () => {
    await app.close();
    await dataDragon.stop();
  });

  it('runs one instance of each module that community shares', () => {
    const names = [...app.get(ModulesContainer).values()].map(({ metatype }) => metatype.name);

    for (const name of ['UserModule', 'ChampionModule', 'ThrottlerModule']) {
      expect(names.filter((other) => other === name)).toEqual([name]);
    }
  });

  describe('publishing', () => {
    it('answers 201 with the location and the id, and the post can be read', async () => {
      const response = await create(alice, {
        title: '  <b>Mid</b> ',
        body: ' Farm.\n',
        build: BUILD,
      }).expect(201);
      const { id } = response.body as { id: string };
      const post = await read(id);

      const image = (path: string) => `${baseUrl}/cdn/1.0.0/img/${path}.png`;
      expect(response.body).toEqual({ id: expect.any(String) as string });
      expect(response.headers['location']).toBe(`${PATH}/${id}`);
      expect(post).toEqual({
        id: expect.any(String) as string,
        author: {
          id: aliceId,
          username: 'alice',
        },
        title: '<b>Mid</b>',
        body: 'Farm.',
        build: {
          champion: {
            id: 'Ahri',
            name: 'Ahri',
            imageUrl: image('champion/Ahri'),
          },
          items: [
            {
              id: 3032,
              name: 'Terminus',
              imageUrl: image('item/3032'),
            },
            {
              id: 3006,
              name: 'Greaves',
              imageUrl: image('item/3006'),
            },
            {
              id: 3031,
              name: 'Edge',
              imageUrl: image('item/3031'),
            },
          ],
        },
        commentCount: 0,
        createdAt: expect.any(String) as string,
        updatedAt: post.createdAt,
      });
      await expect(page()).resolves.toEqual({
        items: [post],
        nextCursor: null,
      });
    });

    it.each([
      ['left out', CONTENT],
      ['null', { ...CONTENT, build: null }],
    ])('accepts a post with its build %s', async (_how, body) => {
      await expect(created(alice, body)).resolves.toMatchObject({ ...CONTENT, build: null });
    });

    it.each([
      ['validation_failed', { ...CONTENT, authorId: MISSING_ID }],
      ['validation_failed', { ...CONTENT, user: 'bob' }],
      ['validation_failed', { title: 'No body' }],
      ['validation_failed', { ...CONTENT, build: { championId: 'Ahri' } }],
      ['validation_failed', { ...CONTENT, build: { ...BUILD, itemIds: [1.5] } }],
      ['validation_failed', { ...CONTENT, build: { ...BUILD, image: 'http://x' } }],
      ['validation_failed', { ...CONTENT, build: { ...BUILD, itemIds: ['3031'] } }],
      ['invalid_post_title', { ...CONTENT, title: 'ab' }],
      ['invalid_post_title', { ...CONTENT, title: '' }],
      ['invalid_post_body', { ...CONTENT, body: '' }],
      ['unknown_champion', { ...CONTENT, build: { ...BUILD, championId: '' } }],
      ['invalid_post_body', { ...CONTENT, body: 'a\u0000' }],
      ['invalid_build', { ...CONTENT, build: { ...BUILD, itemIds: [3031, 3031] } }],
      ['unknown_champion', { ...CONTENT, build: { ...BUILD, championId: 'Teemo' } }],
      ['unknown_champion', { ...CONTENT, build: { ...BUILD, championId: '\u0000' } }],
      ['unknown_item', { ...CONTENT, build: { ...BUILD, itemIds: [3031, 9999] } }],
      ['unknown_item', { ...CONTENT, build: { ...BUILD, itemIds: [1e12] } }],
    ])('answers 400 %s for %j and stores nothing', async (code, body) => {
      const response = await create(alice, body)
        .expect(400)
        .expect('Content-Type', /application\/problem\+json/);

      expect(response.body).toMatchObject({ code });
      await expect(count('posts')).resolves.toBe(0);
      await expect(count('post_items')).resolves.toBe(0);
    });

    it('stores nothing of a post when its items cannot be saved', async () => {
      await whileItemCannotBeSaved(3031, async () => {
        await create(alice, { ...CONTENT, build: BUILD }).expect(500);
      });

      await expect(count('posts')).resolves.toBe(0);
    });

    it('answers 500 and logs a violation that no race explains', async () => {
      await created(alice);
      const log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      await database.query('ALTER TABLE posts ADD CONSTRAINT refuses_title UNIQUE (title)');
      try {
        const response = await create(alice, CONTENT).expect(500);

        expect(response.body).toMatchObject({ code: 'internal_server_error' });
        expect(log).toHaveBeenCalledTimes(1);
      } finally {
        await database.query('ALTER TABLE posts DROP CONSTRAINT refuses_title');
        log.mockRestore();
      }
    });

    it('answers 401 without a token or when its user is gone', async () => {
      await server().post(PATH).send(CONTENT).expect(401);
      await database.query('DELETE FROM users');

      const response = await create(alice, CONTENT).expect(401);

      expect(response.body).toMatchObject({ code: 'unauthenticated' });
    });
  });

  describe('reading one', () => {
    it.each([MISSING_ID, 'nope', '%00'])('answers 404 for %s', async (id) => {
      const response = await get(id).expect(404);

      expect(response.body).toMatchObject({ code: 'post_not_found' });
    });

    it('does not query the database for an id that is not a UUID', async () => {
      const spy = jest.spyOn(database.logger, 'logQuery');
      try {
        await get('nope').expect(404);
        expect(spy).not.toHaveBeenCalled();
      } finally {
        spy.mockRestore();
      }
    });

    it('counts the comments and never shows emails or hashes', async () => {
      const { id } = await created(alice);
      const other = await created(alice);
      await comment(id, 1);
      await comment(id, 2);

      const one = await get(id).expect(200);
      const all = await list().expect(200);

      expect(one.body).toMatchObject({ commentCount: 2 });
      expect(all.body).toMatchObject({
        items: [
          {
            id: other.id,
            commentCount: 0,
          },
          { id, commentCount: 2 },
        ],
      });
      expect(one.text + all.text).not.toMatch(/@example|argon2|password|email/i);
    });

    it('still shows an item that left the catalog', async () => {
      const { id } = await created(alice, { ...CONTENT, build: BUILD });
      await database.query('UPDATE items SET available = false');

      const response = await get(id).expect(200);

      expect(response.body).toMatchObject({
        build: { items: [{ id: 3032 }, { id: 3006 }, { id: 3031 }] },
      });
    });
  });

  describe('editing', () => {
    it('replaces everything for the author, build included', async () => {
      const post = await created(alice, { ...CONTENT, build: BUILD });
      await comment(post.id, 1);

      const next = {
        championId: 'Annie',
        itemIds: [3035, 3032],
      };
      const rebuilt = await update(alice, post.id, { ...CONTENT, build: next }).expect(204);
      expect(rebuilt.text).toBe('');
      await expect(read(post.id)).resolves.toMatchObject({
        build: {
          champion: { id: 'Annie' },
          items: [{ id: 3035 }, { id: 3032 }],
        },
        commentCount: 1,
      });

      await update(alice, post.id, {
        title: 'New one',
        body: 'New',
        build: null,
      }).expect(204);

      const edited = await read(post.id);
      expect(edited).toMatchObject({
        title: 'New one',
        body: 'New',
        build: null,
        createdAt: post.createdAt,
      });
      expect(Date.parse(edited.updatedAt)).toBeGreaterThan(Date.parse(post.updatedAt));
      await expect(count('post_items')).resolves.toBe(0);
    });

    it.each([
      ['another user', () => bob],
      ['an administrator', () => admin],
    ])('answers 403 to %s and changes nothing', async (_who, token) => {
      const post = await created(alice);

      const response = await update(token(), post.id, {
        title: 'Stolen',
        body: 'x',
      }).expect(403);

      expect(response.body).toMatchObject({ code: 'not_post_author' });
      expect((await get(post.id).expect(200)).body).toEqual(post);
    });

    it.each([
      ['validation_failed', { ...CONTENT, authorId: MISSING_ID }],
      ['invalid_post_title', { ...CONTENT, title: 'ab' }],
      ['unknown_champion', { ...CONTENT, build: { ...BUILD, championId: 'Teemo' } }],
      ['unknown_item', { ...CONTENT, build: { ...BUILD, itemIds: [3031, 9999] } }],
    ])('answers 400 %s and keeps the post as it was', async (code, body) => {
      const post = await created(alice, {
        title: 'Before',
        body: 'Before',
        build: BUILD,
      });

      const response = await update(alice, post.id, body).expect(400);

      expect(response.body).toMatchObject({ code });
      expect((await get(post.id).expect(200)).body).toEqual(post);
    });

    it('keeps the post as it was when its new items cannot be saved', async () => {
      const post = await created(alice, {
        title: 'Before',
        body: 'Before',
        build: BUILD,
      });

      await whileItemCannotBeSaved(3035, async () => {
        const next = {
          championId: 'Annie',
          itemIds: [3035],
        };
        await update(alice, post.id, { ...CONTENT, build: next }).expect(500);
      });

      expect((await get(post.id).expect(200)).body).toEqual(post);
    });

    it('answers 401 without a token and 404 for a post that does not exist', async () => {
      await server().put(`${PATH}/${MISSING_ID}`).send(CONTENT).expect(401);
      await update(alice, 'nope', CONTENT).expect(404);

      const response = await update(alice, MISSING_ID, CONTENT).expect(404);

      expect(response.body).toMatchObject({ code: 'post_not_found' });
    });

    it('keeps the content of a single edit when several arrive at once', async () => {
      const { id } = await created(alice, { ...CONTENT, build: BUILD });
      const edits = [
        {
          title: 'First',
          championId: 'Ahri',
          itemIds: [3031, 3032, 3033],
        },
        {
          title: 'Second',
          championId: 'Annie',
          itemIds: [3034, 3035],
        },
        {
          title: 'Third',
          championId: 'Sona',
          itemIds: [3006],
        },
        {
          title: 'Fourth',
          championId: 'MonkeyKing',
          itemIds: [3035, 3031, 3006, 3032],
        },
      ];

      for (let round = 0; round < 5; round += 1) {
        const responses = await Promise.all(
          edits.map(({ title, ...build }) => update(alice, id, { title, body: 'x', build })),
        );

        expect(responses.map(({ status }) => status)).toEqual([204, 204, 204, 204]);
        const post = await read(id);
        const winner = edits.find(({ title }) => title === post.title);
        expect(post).toMatchObject({
          build: {
            champion: { id: winner?.championId },
            items: winner?.itemIds.map((itemId) => ({ id: itemId })),
          },
        });
      }
    });

    it('answers 404 when the post is deleted while being edited', async () => {
      const { id } = await created(alice);

      const response = await whileBeingDeleted(database, 'posts', id, async () =>
        update(alice, id, { ...CONTENT, build: BUILD }),
      );

      expect(response.status).toBe(404);
    });
  });

  describe('deleting', () => {
    it.each([
      ['the author', () => alice],
      ['an administrator', () => admin],
    ])('answers 204 to %s and removes items and comments', async (_who, token) => {
      const { id } = await created(alice, { ...CONTENT, build: BUILD });
      await comment(id, 1);

      await remove(token(), id).expect(204);

      await get(id).expect(404);
      await expect(count('post_items')).resolves.toBe(0);
      await expect(count('comments')).resolves.toBe(0);
    });

    it('answers 403 to another user and keeps the post', async () => {
      const { id } = await created(alice);

      const response = await remove(bob, id).expect(403);

      expect(response.body).toMatchObject({ code: 'not_post_author' });
      await get(id).expect(200);
    });

    it('answers 401 without a token and 404 for a post that does not exist', async () => {
      await server().delete(`${PATH}/${MISSING_ID}`).expect(401);
      await remove(admin, 'nope').expect(404);

      const response = await remove(admin, MISSING_ID).expect(404);

      expect(response.body).toMatchObject({ code: 'post_not_found' });
    });

    it('answers 404 when someone else deletes it first', async () => {
      const { id } = await created(alice);

      const response = await whileBeingDeleted(database, 'posts', id, async () =>
        remove(alice, id),
      );

      expect(response.status).toBe(404);
    });
  });

  describe('listing', () => {
    it('shows the most recent first, by id when created at once', async () => {
      await insert(2, '2026-01-02T00:00:00Z');
      await insert(9, '2026-01-01T00:00:00Z');
      await insert(3, '2026-01-02T00:00:00Z');
      await insert(1, '2026-01-03T00:00:00Z');

      await expect(idsOf()).resolves.toEqual([1, 3, 2, 9].map(postId));
    });

    // Its index already returns ties by id, which would hide a query that does not ask for it.
    it('orders ties by id without the help of the index', async () => {
      await database.query('DROP INDEX posts_created_at_id_idx');
      try {
        for (const n of [2, 4, 1, 3]) await insert(n, '2026-01-02T00:00:00Z');

        await expect(idsOf()).resolves.toEqual([4, 3, 2, 1].map(postId));
      } finally {
        await database.query(
          'CREATE INDEX posts_created_at_id_idx ON posts (created_at DESC, id DESC)',
        );
      }
    });

    it('filters by champion, also across pages', async () => {
      await insert(1, '2026-01-01T00:00:00Z', 'Ahri');
      await insert(2, '2026-01-02T00:00:00Z', 'Annie');
      await insert(3, '2026-01-03T00:00:00Z');
      await insert(4, '2026-01-04T00:00:00Z', 'Ahri');
      await database.query(
        `INSERT INTO post_items VALUES ($1, 1, 3031), ($2, 1, 3031), ($3, 1, 3031)`,
        [postId(1), postId(2), postId(4)],
      );

      await expect(walk('championId=Ahri&limit=1')).resolves.toEqual([4, 1].map(postId));
      await expect(page('?championId=Teemo')).resolves.toEqual({
        items: [],
        nextCursor: null,
      });
    });

    it('neither repeats nor skips when a post is published between pages', async () => {
      for (const n of [1, 2, 3, 4]) await insert(n, `2026-01-0${n}T00:00:00Z`);

      const seen = await walk('limit=2', () => create(bob, CONTENT).expect(201));

      expect(seen).toEqual([4, 3, 2, 1].map(postId));
    });

    it.each([1, 2, 3])(
      'pages through posts of the same instant or microseconds apart, %i at a time',
      async (limit) => {
        for (const n of [2, 4, 1, 3]) await insert(n, '2026-01-02T00:00:00Z');
        await insert(6, '2026-01-01T00:00:00.000200Z');
        await insert(5, '2026-01-01T00:00:00.000400Z');

        await expect(walk(`limit=${limit}`)).resolves.toEqual([4, 3, 2, 1, 6, 5].map(postId));
      },
    );

    it('returns 20 by default, up to 50, and no cursor when the last page is full', async () => {
      for (let n = 1; n <= 50; n += 1) await insert(n, '2026-01-01T00:00:00Z');

      const first = await page();
      expect(first.items).toHaveLength(20);
      expect(first.nextCursor).toEqual(expect.any(String));
      const all = await page('?limit=50');
      expect(all.items).toHaveLength(50);
      expect(all.nextCursor).toBeNull();
    });

    it.each([
      'limit=0',
      'limit=51',
      'limit=abc',
      'championId=%00',
      'championId=Ahri&championId=Annie',
      'page=2',
    ])('answers 400 to ?%s', async (query) => {
      const response = await list(`?${query}`).expect(400);

      expect(response.body).toMatchObject({ code: 'validation_failed' });
    });

    it.each([
      ['that is empty', ''],
      ['that is not base64url', `${cursorFor(validCursor)}!`],
      ['that is not JSON', Buffer.from('posts').toString('base64url')],
      ['that is not an object', cursorFor([1])],
      ['without a list', cursorFor({ ...validCursor, list: undefined })],
      ['of another list', cursorFor({ ...validCursor, list: `comments:${MISSING_ID}` })],
      ['with an impossible date', cursorFor({ ...validCursor, createdAt: '2026-02-30T00:00:00Z' })],
      ['with year zero', cursorFor({ ...validCursor, createdAt: '0000-01-01T00:00:00.000Z' })],
      ['with a number as date', cursorFor({ ...validCursor, createdAt: 0 })],
      ['with a broken id', cursorFor({ ...validCursor, id: "' OR 1=1" })],
    ])('answers 400 to a cursor %s', async (_what, cursor) => {
      const response = await list(`?cursor=${encodeURIComponent(cursor)}`).expect(400);

      expect(response.body).toMatchObject({ code: 'invalid_cursor' });
    });

    it('accepts the cursor the broken ones are made from', async () => {
      await list(`?cursor=${cursorFor(validCursor)}`).expect(200);
    });

    it('makes the same queries for 5 posts as for 50, five at most', async () => {
      const queriesFor = async (posts: number) => {
        await database.query('DELETE FROM posts');
        for (let n = 1; n <= posts; n += 1) {
          await insert(n, '2026-01-01T00:00:00Z', 'Ahri');
          await database.query('INSERT INTO post_items VALUES ($1, 1, 3031)', [postId(n)]);
        }
        const spy = jest.spyOn(database.logger, 'logQuery');
        try {
          expect((await page('?limit=50')).items).toHaveLength(posts);
          return spy.mock.calls.length;
        } finally {
          spy.mockRestore();
        }
      };

      const few = await queriesFor(5);
      const many = await queriesFor(50);

      expect(many).toBe(few);
      expect(few).toBeGreaterThan(0);
      expect(few).toBeLessThanOrEqual(5);
    });

    it.each([
      ['', 'posts_created_at_id_idx'],
      ['championId=Ahri&', 'posts_champion_id_created_at_id_idx'],
    ])('reads 10,000 posts through the index with ?%s', async (filter, index) => {
      await database.query(
        `INSERT INTO posts (id, author_id, title, body, champion_id, created_at, updated_at)
         SELECT gen_random_uuid(), $1, 'Title', 'Body',
           CASE WHEN n % 50 = 0 THEN 'Ahri' ELSE (ARRAY['Annie', 'Sona', 'MonkeyKing'])[1 + n % 3] END,
           t, t
         FROM generate_series(1, 10000) AS n,
           LATERAL (SELECT timestamptz '2026-01-01' + n * interval '1 minute' AS t) AS dates`,
        [aliceId],
      );
      await database.query('ANALYZE posts');
      const after = cursorFor({ ...validCursor, createdAt: '2026-01-04T00:00:00.000Z' });

      for (const query of [`?${filter}limit=20`, `?${filter}limit=20&cursor=${after}`]) {
        const spy = jest.spyOn(database.manager, 'query');
        await list(query).expect(200);
        const call = spy.mock.calls.find(([sql]) => sql.includes('FROM posts p'));
        spy.mockRestore();
        const [sql, parameters] = call ?? [''];

        const explained = await database.query<object[]>(`EXPLAIN ${sql}`, parameters);
        const plan = explained.map((row) => Object.values(row).join()).join('\n');

        expect(plan).toContain(`using ${index} on posts p`);
        expect(plan).not.toMatch(/Seq Scan on posts|Sort Key: p\./);
        if (query.includes('cursor')) {
          expect(plan).toMatch(/Index Cond: .*ROW\(created_at, id\) </);
        }
      }
    });
  });
});
