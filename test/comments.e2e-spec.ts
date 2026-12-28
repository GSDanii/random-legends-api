import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { promoteUser } from '#/commands/user/promote-user';
import { createTestApp } from '#test/support/app';
import { authClient, signUp, tokensFrom } from '#test/support/auth';
import { resetDatabase, whileBeingDeleted } from '#test/support/database';

const POSTS = '/api/v1/posts';
const MISSING_ID = '11111111-1111-4111-8111-111111111111';
const PRIVATE = /@example|argon2|password|email/i;

interface CommentBody {
  id: string;
  author: { id: string; username: string };
  body: string;
  createdAt: string;
}
interface PageBody {
  items: CommentBody[];
  nextCursor: string | null;
}

// Chosen ids, so that the order between comments of the same instant is known.
const fixedId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const cursorFor = (list: string) =>
  Buffer.from(
    JSON.stringify({ list, createdAt: '2026-01-01T00:00:00.000Z', id: MISSING_ID }),
  ).toString('base64url');

describe('Comments', () => {
  let app: NestExpressApplication;
  let database: DataSource;
  // alice writes the posts and bob the comments.
  let alice: string;
  let bob: string;
  let admin: string;
  let carol: string;
  let bobId: string;
  let post: string;

  const server = () => request(app.getHttpServer());
  const bearer = (token: string) => `Bearer ${token}`;
  const list = (postId: string, query = '') => server().get(`${POSTS}/${postId}/comments${query}`);
  const create = (as: string, postId: string, body: object = { body: 'Nice' }) =>
    server().post(`${POSTS}/${postId}/comments`).set('Authorization', bearer(as)).send(body);
  const remove = (as: string, id: string) =>
    server().delete(`/api/v1/comments/${id}`).set('Authorization', bearer(as));
  const removePost = (as: string, id: string) =>
    server().delete(`${POSTS}/${id}`).set('Authorization', bearer(as));
  const created = async (as: string, postId: string, body = 'Nice') =>
    ((await create(as, postId, { body }).expect(201)).body as { id: string }).id;
  const newPost = async () => {
    const response = await server()
      .post(POSTS)
      .set('Authorization', bearer(alice))
      .send({ title: 'Mid lane', body: 'Farm and roam.' })
      .expect(201);
    return (response.body as { id: string }).id;
  };
  const page = async (postId: string, query = '') =>
    (await list(postId, query).expect(200)).body as PageBody;
  const idsOf = async (postId: string) => (await page(postId)).items.map(({ id }) => id);
  const count = async () => {
    const [row] = await database.query<{ total: number }[]>(
      'SELECT count(*)::int AS total FROM comments',
    );
    return row?.total;
  };
  const insert = (n: number, createdAt: string, postId = post, authorId = bobId) =>
    database.query(
      `INSERT INTO comments (id, post_id, author_id, body, created_at)
       VALUES ($1, $2, $3, 'Nice', $4)`,
      [fixedId(n), postId, authorId, createdAt],
    );

  /** Follows the cursors from the start, running `between` after the first page. */
  const walk = async (limit: number, between: () => Promise<unknown> = () => Promise.resolve()) => {
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const body: PageBody = await page(
        post,
        `?limit=${limit}${cursor ? `&cursor=${cursor}` : ''}`,
      );
      seen.push(...body.items.map(({ id }) => id));
      if (!cursor) await between();
      cursor = body.nextCursor;
    } while (cursor && seen.length < 100);
    return seen;
  };

  beforeAll(async () => {
    app = await createTestApp();
    database = app.get(DataSource);
  });

  beforeEach(async () => {
    await resetDatabase(database);
    alice = (await signUp(app, 'alice')).accessToken;
    bob = (await signUp(app, 'bob')).accessToken;
    carol = (await signUp(app, 'carol')).accessToken;
    admin = (await signUp(app, 'root', 'ADMIN')).accessToken;
    const [user] = await database.query<{ id: string }[]>(
      `SELECT id FROM users WHERE username = 'bob'`,
    );
    bobId = user?.id ?? '';
    post = await newPost();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('publishing', () => {
    it('answers 201 with the id, and the comment can be read with its author', async () => {
      const response = await create(bob, post, { body: '  <b>Nice</b>\n' }).expect(201);
      expect(response.body).toEqual({ id: expect.any(String) as string });
      const { id } = response.body as { id: string };

      const all = await list(post).expect(200);

      expect(all.body).toEqual({
        items: [
          {
            id,
            author: { id: bobId, username: 'bob' },
            body: '<b>Nice</b>',
            createdAt: expect.any(String) as string,
          },
        ],
        nextCursor: null,
      });
      expect(all.text).not.toMatch(PRIVATE);
      expect((await server().get(`${POSTS}/${post}`).expect(200)).body).toMatchObject({
        commentCount: 1,
      });
    });

    it.each([
      ['validation_failed', {}],
      ['validation_failed', { body: 1 }],
      ['validation_failed', { body: 'Nice', authorId: MISSING_ID }],
      ['validation_failed', { body: 'Nice', postId: MISSING_ID }],
      ['invalid_comment_body', { body: '' }],
      ['invalid_comment_body', { body: '   ' }],
      ['invalid_comment_body', { body: 'a'.repeat(1001) }],
      ['invalid_comment_body', { body: 'a\u0000' }],
    ])('answers 400 %s for %j and stores nothing', async (code, body) => {
      const response = await create(bob, post, body)
        .expect(400)
        .expect('Content-Type', /application\/problem\+json/);

      expect(response.body).toMatchObject({ code });
      await expect(count()).resolves.toBe(0);
    });

    it('answers 401 without a token or when its user is gone', async () => {
      await server().post(`${POSTS}/${post}/comments`).send({ body: 'Nice' }).expect(401);
      await database.query(`DELETE FROM users WHERE username = 'bob'`);

      const response = await create(bob, post).expect(401);

      expect(response.body).toMatchObject({ code: 'unauthenticated' });
    });

    it.each([MISSING_ID, 'nope', '%00'])('answers 404 for the post %s', async (id) => {
      const response = await create(bob, id).expect(404);

      expect(response.body).toMatchObject({ code: 'post_not_found' });
    });

    it('refuses a comment on a post deleted while being commented', async () => {
      const response = await whileBeingDeleted(database, 'posts', post, async () =>
        create(bob, post),
      );

      expect([404, 409]).toContain(response.status);
      expect(['post_not_found', 'conflict']).toContain((response.body as { code: string }).code);
      await expect(count()).resolves.toBe(0);
    });

    it('leaves no orphan and never fails when commenting and deleting at once', async () => {
      for (let round = 0; round < 25; round += 1) {
        const id = await newPost();
        const comment = async () => (await create(bob, id)).status;
        const remove = async () => (await removePost(alice, id)).status;

        const [first, deletion, ...rest] = await Promise.all([
          comment(),
          remove(),
          comment(),
          comment(),
          comment(),
        ]);

        expect(deletion).toBe(204);
        for (const status of [first, ...rest]) expect([201, 404, 409]).toContain(status);
        await expect(count()).resolves.toBe(0);
      }
    });
  });

  describe('listing', () => {
    it('shows the oldest first, by id when created at once', async () => {
      await insert(2, '2026-01-02T00:00:00Z');
      await insert(9, '2026-01-03T00:00:00Z');
      await insert(3, '2026-01-02T00:00:00Z');
      await insert(1, '2026-01-01T00:00:00Z');

      await expect(idsOf(post)).resolves.toEqual([1, 2, 3, 9].map(fixedId));
    });

    // Its index already returns ties by id, which would hide a query that does not ask for it.
    it('orders ties by id without the help of the index', async () => {
      await database.query('DROP INDEX comments_post_id_created_at_id_idx');
      try {
        for (const n of [2, 4, 1, 3]) await insert(n, '2026-01-02T00:00:00Z');

        await expect(idsOf(post)).resolves.toEqual([1, 2, 3, 4].map(fixedId));
      } finally {
        await database.query(
          'CREATE INDEX comments_post_id_created_at_id_idx ON comments (post_id, created_at, id)',
        );
      }
    });

    it('shows only the comments of the post, also across pages', async () => {
      const other = await newPost();
      await insert(1, '2026-01-01T00:00:00Z');
      await insert(2, '2026-01-02T00:00:00Z', other);
      await insert(3, '2026-01-03T00:00:00Z');

      await expect(walk(1)).resolves.toEqual([1, 3].map(fixedId));
      await expect(idsOf(other)).resolves.toEqual([fixedId(2)]);
    });

    it('answers an empty page for a post without comments', async () => {
      await expect(page(post)).resolves.toEqual({ items: [], nextCursor: null });
    });

    it.each([1, 2, 3])(
      'pages through comments of the same instant, %i at a time, and reaches the new ones',
      async (limit) => {
        for (const n of [2, 4, 1, 3]) await insert(n, '2026-01-02T00:00:00Z');
        let added = '';

        const seen = await walk(limit, async () => {
          added = await created(carol, post);
        });

        expect(seen).toEqual([...[1, 2, 3, 4].map(fixedId), added]);
      },
    );

    it('returns 20 by default, up to 50, and no cursor when the last page is full', async () => {
      for (let n = 1; n <= 50; n += 1) await insert(n, '2026-01-01T00:00:00Z');

      const first = await page(post);
      expect(first.items).toHaveLength(20);
      expect(first.nextCursor).toEqual(expect.any(String));
      const all = await page(post, '?limit=50');
      expect(all.items).toHaveLength(50);
      expect(all.nextCursor).toBeNull();
    });

    it('accepts its cursor however the id of the post is written', async () => {
      await list(post.toUpperCase(), `?cursor=${cursorFor(`comments:${post}`)}`).expect(200);
    });

    it.each([MISSING_ID, 'nope'])('answers 404 for the post %s, also with a cursor', async (id) => {
      for (const query of ['', `?cursor=${cursorFor(`comments:${id}`)}`]) {
        const response = await list(id, query).expect(404);

        expect(response.body).toMatchObject({ code: 'post_not_found' });
      }
    });

    it('answers 400 to the cursor of another post', async () => {
      const other = await newPost();
      await insert(1, '2026-01-01T00:00:00Z', other);
      await insert(2, '2026-01-02T00:00:00Z', other);
      const { nextCursor } = await page(other, '?limit=1');

      const response = await list(post, `?cursor=${nextCursor}`).expect(400);

      expect(response.body).toMatchObject({ code: 'invalid_cursor' });
    });

    it.each([
      ['of the list of posts', cursorFor('posts')],
      ['that is not a cursor', 'nope'],
    ])('answers 400 to a cursor %s', async (_what, cursor) => {
      const response = await list(post, `?cursor=${cursor}`).expect(400);

      expect(response.body).toMatchObject({ code: 'invalid_cursor' });
    });

    it.each(['limit=0', 'limit=51', 'page=2'])('answers 400 to ?%s', async (query) => {
      const response = await list(post, `?${query}`).expect(400);

      expect(response.body).toMatchObject({ code: 'validation_failed' });
    });

    it('makes the same queries for one author as for many', async () => {
      const queries = async () => {
        const spy = jest.spyOn(database.logger, 'logQuery');
        try {
          await page(post, '?limit=50');
          return spy.mock.calls.length;
        } finally {
          spy.mockRestore();
        }
      };
      await insert(1, '2026-01-01T00:00:00Z');
      const one = await queries();
      const users = await database.query<{ id: string }[]>('SELECT id FROM users');
      for (const [n, { id }] of users.entries()) {
        await insert(n + 2, '2026-01-02T00:00:00Z', post, id);
      }

      await expect(queries()).resolves.toBe(one);
      expect(one).toBe(3);
    });
  });

  describe('deleting', () => {
    it.each([
      ['its author', () => bob],
      ['an administrator', () => admin],
    ])('answers 204 to %s', async (_who, token) => {
      const id = await created(bob, post);
      const kept = await created(bob, post);

      await remove(token(), id).expect(204);

      await expect(idsOf(post)).resolves.toEqual([kept]);
    });

    it.each([
      ['the author of the post', () => alice],
      ['another user', () => carol],
    ])('answers 403 to %s and keeps the comment', async (_who, token) => {
      const id = await created(bob, post);

      const response = await remove(token(), id).expect(403);

      expect(response.body).toMatchObject({ code: 'not_comment_author' });
      expect(response.text).not.toMatch(PRIVATE);
      await expect(idsOf(post)).resolves.toEqual([id]);
    });

    it('answers 401 without a token', async () => {
      const id = await created(bob, post);

      await server().delete(`/api/v1/comments/${id}`).expect(401);

      await expect(count()).resolves.toBe(1);
    });

    it.each([MISSING_ID, 'nope', '%00'])('answers 404 for %s', async (id) => {
      const response = await remove(admin, id).expect(404);

      expect(response.body).toMatchObject({ code: 'comment_not_found' });
    });

    it('answers 404 when someone else deletes it first', async () => {
      const id = await created(bob, post);

      const response = await whileBeingDeleted(database, 'comments', id, async () =>
        remove(bob, id),
      );

      expect(response.status).toBe(404);
    });
  });

  describe('promoting to administrator', () => {
    it('lets the user delete what others wrote, from the next access token', async () => {
      const dave = await signUp(app, 'dave');
      await remove(dave.accessToken, await created(bob, post)).expect(403);
      await removePost(dave.accessToken, post).expect(403);

      const url = process.env.DATABASE_URL ?? '';
      await expect(promoteUser(url, '  DAVE@Example.com ')).resolves.toEqual({
        email: 'dave@example.com',
      });
      await promoteUser(url, 'dave@example.com');

      // The role travels in the access token, so the one already issued keeps the old one.
      await removePost(dave.accessToken, post).expect(403);
      const response = await authClient(app).refresh(dave.refreshToken).expect(200);
      await removePost(tokensFrom(response.body).accessToken, post).expect(204);
      await expect(count()).resolves.toBe(0);
    });

    it('fails for an email nobody has', async () => {
      await expect(
        promoteUser(process.env.DATABASE_URL ?? '', 'nobody@example.com'),
      ).rejects.toMatchObject({ code: 'user_not_found' });
    });
  });
});
