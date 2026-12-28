import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createTestApp } from '#test/support/app';
import { authClient, PASSWORD, tokensFrom } from '#test/support/auth';
import { resetDatabase } from '#test/support/database';

const EMAIL = 'ahri@example.com';
const PROBLEM = /application\/problem\+json/;

describe('Identity and access', () => {
  let app: NestExpressApplication;
  let database: DataSource;
  let api: ReturnType<typeof authClient>;

  beforeAll(async () => {
    app = await createTestApp();
    database = app.get(DataSource);
    api = authClient(app);
  });

  beforeEach(async () => {
    await resetDatabase(database);
  });

  afterAll(async () => {
    await app.close();
  });

  async function signIn() {
    await api.register(EMAIL, 'Ahri').expect(201);
    const response = await api.login(EMAIL).expect(200).expect('Cache-Control', 'no-store');
    return tokensFrom(response);
  }

  async function count(sql: string): Promise<number> {
    const [row] = await database.query<{ total: string }[]>(sql);
    return Number(row?.total);
  }

  const revokedSessions = () =>
    count('SELECT count(*) AS total FROM sessions WHERE revoked_at IS NOT NULL');

  describe('POST /auth/register', () => {
    it('creates a user and returns only public fields', async () => {
      const response = await api.register('  Ahri@Example.com ', 'Ahri_9').expect(201);

      expect(response.body).toEqual({
        id: expect.any(String) as string,
        email: EMAIL,
        username: 'Ahri_9',
        role: 'USER',
        createdAt: expect.any(String) as string,
      });
      expect(response.text).not.toContain(PASSWORD);
      expect(response.text).not.toContain('argon2');
      const [stored] = await database.query<{ password_hash: string }[]>(
        'SELECT password_hash FROM users',
      );
      expect(stored?.password_hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    });

    it.each([
      [
        'a missing field',
        {
          email: EMAIL,
          username: 'Ahri',
        },
      ],
      [
        'an unknown field',
        {
          email: EMAIL,
          username: 'Ahri',
          password: PASSWORD,
          role: 'ADMIN',
        },
      ],
      [
        'a wrong type',
        {
          email: EMAIL,
          username: 'Ahri',
          password: 123456789012,
        },
      ],
    ])('rejects %s', async (_case, body) => {
      const response = await api.post('register', body).expect(400).expect('Content-Type', PROBLEM);

      expect(response.body).toMatchObject({ code: 'validation_failed' });
    });

    it('names every field that is wrong at once', async () => {
      const response = await api.post('register', {}).expect(400);

      const { errors } = response.body as { errors: { path: string }[] };
      expect(errors.map(({ path }) => path)).toEqual(['email', 'username', 'password']);
    });

    it.each([
      ['invalid_email', '', 'Ahri', PASSWORD],
      ['invalid_username', EMAIL, '', PASSWORD],
      ['invalid_password', EMAIL, 'Ahri', ''],
    ])('leaves an empty field to the rules: %s', async (code, email, username, password) => {
      const response = await api.register(email, username, password).expect(400);

      expect(response.body).toMatchObject({ code });
    });

    it.each([
      ['invalid_email', 'nope', 'Ahri', PASSWORD],
      ['invalid_username', EMAIL, 'a b', PASSWORD],
      ['invalid_password', EMAIL, 'Ahri', 'too-short'],
    ])('rejects a rule violation with %s', async (code, email, username, password) => {
      const response = await api.register(email, username, password).expect(400);

      expect(response.body).toMatchObject({ code });
      expect(response.text).not.toContain(password);
    });

    it.each([
      ['email_taken', 'AHRI@EXAMPLE.COM', 'Other'],
      ['username_taken', 'other@example.com', 'aHrI'],
    ])('answers 409 %s ignoring case', async (code, email, username) => {
      await api.register(EMAIL, 'Ahri').expect(201);

      const response = await api
        .register(email, username)
        .expect(409)
        .expect('Content-Type', PROBLEM);

      expect(response.body).toMatchObject({ code });
      expect(response.text).not.toContain(email);
    });

    it('does not take an underscore in a username for any character', async () => {
      await api.register('a@example.com', 'AhriXx').expect(201);

      await api.register('b@example.com', 'ahri_x').expect(201);
    });

    it.each<[string, [string, string], [string, string]]>([
      ['email_taken', [EMAIL, 'First'], [EMAIL, 'Second']],
      ['username_taken', ['a@example.com', 'Ahri'], ['b@example.com', 'AHRI']],
    ])('lets one of two simultaneous registrations win (%s)', async (code, first, second) => {
      const responses = await Promise.all([api.register(...first), api.register(...second)]);

      expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
      // In a race the unique constraint can answer before the check does.
      expect(responses.find((response) => response.status === 409)?.body).toMatchObject({
        code: expect.stringMatching(`^(${code}|conflict)$`) as string,
      });
      expect(await count('SELECT count(*) AS total FROM users')).toBe(1);
    });
  });

  describe('POST /auth/login', () => {
    it('returns a pair of tokens', async () => {
      await api.register(EMAIL, 'Ahri').expect(201);

      const response = await api.login('AHRI@example.com').expect(200);

      tokensFrom(response);
      expect(response.text).not.toContain(PASSWORD);
    });

    it('answers an identical 401 whatever is wrong', async () => {
      await api.register(EMAIL, 'Ahri').expect(201);

      const responses = await Promise.all([
        api.login(EMAIL, 'wrong-horse-battery'),
        api.login('nobody@example.com'),
        api.login('not-an-email'),
        api.login(EMAIL, 'short'),
      ]);

      for (const response of responses) {
        expect(response.status).toBe(401);
        expect(response.body).toEqual({
          type: 'about:blank',
          title: 'Unauthorized',
          status: 401,
          code: 'invalid_credentials',
          detail: 'Invalid email or password',
        });
      }
    });

    it('takes empty credentials for wrong ones, not for a malformed request', async () => {
      const responses = await Promise.all([api.login(''), api.login(EMAIL, '')]);

      expect(responses.map(({ status }) => status)).toEqual([401, 401]);
    });

    it('rejects a malformed request', async () => {
      await api.post('login', { email: EMAIL }).expect(400).expect('Content-Type', PROBLEM);
    });
  });

  describe('POST /auth/refresh', () => {
    const expectRejected = async (refreshToken: string) => {
      const response = await api.refresh(refreshToken).expect(401).expect('Content-Type', PROBLEM);
      expect(response.body).toEqual({
        type: 'about:blank',
        title: 'Unauthorized',
        status: 401,
        code: 'invalid_refresh_token',
        detail: 'The refresh token is not valid',
      });
    };

    it('rotates the pair of tokens', async () => {
      const first = await signIn();

      const response = await api.refresh(first.refreshToken).expect(200);

      const second = tokensFrom(response);
      expect(second.refreshToken).not.toBe(first.refreshToken);
      await api.me(second.accessToken).expect(200);
      await api.refresh(second.refreshToken).expect(200);
    });

    it.each(['unknown', ''])('rejects the unknown token "%s"', async (refreshToken) => {
      await expectRejected(refreshToken);
    });

    it.each([
      ['an expired token', `UPDATE refresh_tokens SET expires_at = now() - interval '1 second'`],
      ['an expired session', `UPDATE sessions SET expires_at = now() - interval '1 second'`],
      ['a revoked session', `UPDATE sessions SET revoked_at = now()`],
    ])('rejects %s', async (_case, sql) => {
      const { refreshToken } = await signIn();
      await database.query(sql);

      await expectRejected(refreshToken);
    });

    it('never issues a token that outlives its session', async () => {
      const { refreshToken } = await signIn();
      await database.query(
        `UPDATE sessions SET expires_at = date_trunc('second', now()) + interval '1 day'`,
      );

      await api.refresh(refreshToken).expect(200);

      const outliving = await count(
        `SELECT count(*) AS total FROM refresh_tokens t JOIN sessions s ON s.id = t.session_id
         WHERE t.consumed_at IS NULL AND t.expires_at <> s.expires_at`,
      );
      expect(outliving).toBe(0);
    });

    it('revokes the whole session when a token is reused', async () => {
      const first = await signIn();
      const second = tokensFrom(await api.refresh(first.refreshToken).expect(200));

      await expectRejected(first.refreshToken);

      expect(await revokedSessions()).toBe(1);
      await expectRejected(second.refreshToken);
    });

    it('serialises two simultaneous uses of one token and revokes the session', async () => {
      const { refreshToken } = await signIn();

      const responses = await Promise.all([api.refresh(refreshToken), api.refresh(refreshToken)]);

      expect(responses.map((response) => response.status).sort()).toEqual([200, 401]);
      expect(await revokedSessions()).toBe(1);
      const [winner] = responses.filter((response) => response.status === 200).map(tokensFrom);
      await expectRejected(winner?.refreshToken ?? '');
    });

    it('does not spend the token when its user cannot be read', async () => {
      const { refreshToken } = await signIn();

      await database.query('ALTER TABLE users RENAME COLUMN role TO role_hidden');
      try {
        await api.refresh(refreshToken).expect(500);
      } finally {
        await database.query('ALTER TABLE users RENAME COLUMN role_hidden TO role');
      }

      await api.refresh(refreshToken).expect(200);
    });

    it('rejects a token after logout', async () => {
      const tokens = await signIn();
      await api.logout(tokens.accessToken).expect(204);

      await expectRejected(tokens.refreshToken);
    });

    it('rejects a malformed request', async () => {
      await api.post('refresh', {}).expect(400).expect('Content-Type', PROBLEM);
    });
  });

  describe('POST /auth/logout', () => {
    it('revokes the session, and repeating it also answers 204', async () => {
      const { accessToken } = await signIn();

      await api.logout(accessToken).expect(204);
      await api.logout(accessToken).expect(204);

      expect(await revokedSessions()).toBe(1);
    });

    it('requires an access token', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/logout')
        .expect(401)
        .expect('Content-Type', PROBLEM);

      expect(response.body).toMatchObject({ code: 'unauthenticated' });
    });
  });

  describe('GET /users/me', () => {
    const settings = {
      algorithm: 'HS256',
      issuer: 'random-legends-api',
      audience: 'random-legends-api',
    } as const;
    const signForRealUser = async (
      options: { expiresIn?: number; issuer?: string; audience?: string } = {},
    ) => {
      const { accessToken } = await signIn();
      const jwt = new JwtService({ secret: process.env.JWT_SECRET ?? '' });
      const { sub, sid, role } = jwt.decode<{ sub: string; sid: string; role: string }>(
        accessToken,
      );
      return jwt.sign({ sub, sid, role }, { ...settings, expiresIn: 60, ...options });
    };
    const base64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

    it('returns the authenticated user without sensitive data', async () => {
      const { accessToken } = await signIn();

      const response = await api.me(accessToken).expect(200);

      expect(Object.keys(response.body as object).sort()).toEqual([
        'createdAt',
        'email',
        'id',
        'role',
        'username',
      ]);
      expect(response.text).not.toContain('argon2');
    });

    it('answers 401 without a token', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/users/me')
        .expect(401)
        .expect('Content-Type', PROBLEM);
    });

    it.each([
      ['an expired token', { expiresIn: -10 }],
      ['another issuer', { issuer: 'someone-else' }],
      ['another audience', { audience: 'someone-else' }],
    ])('answers 401 to %s', async (_case, options) => {
      await api.me(await signForRealUser(options)).expect(401);
    });

    it('accepts the same token when nothing is changed', async () => {
      await api.me(await signForRealUser()).expect(200);
    });

    it('answers 401 to an altered signature', async () => {
      const { accessToken } = await signIn();
      const [header, payload, signature = ''] = accessToken.split('.');
      const altered = `${signature.startsWith('A') ? 'B' : 'A'}${signature.slice(1)}`;

      await api.me(`${header}.${payload}.${altered}`).expect(401);
    });

    it('answers 401 to an unsigned token (alg: none)', async () => {
      const { accessToken } = await signIn();
      const payload = accessToken.split('.')[1];

      await api
        .me(
          `${base64({
            alg: 'none',
            typ: 'JWT',
          })}.${payload}.`,
        )
        .expect(401);
    });

    it('answers 401 once the user no longer exists', async () => {
      const { accessToken } = await signIn();
      await database.query('DELETE FROM users');

      await api.me(accessToken).expect(401);
    });
  });
});
