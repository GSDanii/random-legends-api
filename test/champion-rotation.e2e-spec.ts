import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import Joi from 'joi';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { parseSyncEnv } from '#/config/env';
import { RiotWrapper } from '#shared/infrastructure/wrapper/riot-wrapper';
import { createTestApp } from '#test/support/app';
import { syncOutcome } from '#test/support/catalog';
import { FakeDataDragon } from '#test/support/data-dragon';
import { resetDatabase } from '#test/support/database';
import { FakeRiot, type RiotReply } from '#test/support/riot';

const KEY = 'RGAPI-sentinel-key';
const PATH = '/euw1/lol/platform/v3/champion-rotations';
const ROUTE = '/lol/platform/v3/champion-rotations';
const ROTATION = {
  sr: [62, 999, 103, 1],
  newplayer: [37],
  maxNewPlayerLevel: 10,
};
const OK: RiotReply = { body: ROTATION };
const RATE_LIMITED: RiotReply = {
  status: 429,
  headers: { 'retry-after': '30' },
};

describe('Champion rotation', () => {
  const dataDragon = new FakeDataDragon();
  const riot = new FakeRiot();
  const now = Date.now.bind(Date);
  let elapsed = 0;
  let riotUrl: string;
  let baseUrl: string;
  let app: NestExpressApplication;
  let logged: string[];

  const pass = (seconds: number) => (elapsed += seconds * 1000);
  const get = () => request(app.getHttpServer()).get('/api/v1/champion-rotation');
  const sync = async () => {
    const env = parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl });
    await expect(syncOutcome(env)).resolves.toMatchObject({ ok: true });
  };
  const unavailable = async () => {
    const response = await get()
      .expect(503)
      .expect('Content-Type', /application\/problem\+json/);
    expect(response.body).toMatchObject({ code: 'riot_unavailable' });
    expect(JSON.stringify(response.body)).not.toContain(KEY);
    return response;
  };

  beforeAll(async () => {
    baseUrl = await dataDragon.start();
    riotUrl = await riot.start();
    app = await createTestApp({
      DATA_DRAGON_URL: baseUrl,
      RIOT_API_URL: riotUrl,
      RIOT_API_KEY: KEY,
    });
  });

  beforeEach(() => {
    riot.reset();
    pass(2 * 60 * 60);
    jest.spyOn(Date, 'now').mockImplementation(() => now() + elapsed);
    logged = [];
    for (const level of ['error', 'warn'] as const) {
      jest.spyOn(Logger.prototype, level).mockImplementation((...messages: string[]) => {
        logged.push(messages.join(' '));
      });
    }
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
    await riot.stop();
    await dataDragon.stop();
  });

  it('is not ready before the first synchronisation', async () => {
    riot.reply(PATH, OK);

    const response = await get().expect(503);

    expect(response.body).toMatchObject({ code: 'catalog_not_ready' });
  });

  describe('with a synced catalog', () => {
    const names = (champions: { name: string }[]) => champions.map(({ name }) => name);

    beforeAll(async () => {
      await sync();
    });

    it('lists the known champions of the rotation sorted by name', async () => {
      riot.reply(PATH, OK);

      const response = await get().expect(200);

      const body = response.body as Record<'champions' | 'newPlayerChampions', { name: string }[]>;
      expect(names(body.champions)).toEqual(['Ahri', 'Annie', 'Wukong']);
      expect(body.newPlayerChampions).toEqual([
        {
          id: 'Sona',
          name: 'Sona',
          title: 'the Sona',
          tags: ['Support'],
          imageUrl: `${baseUrl}/cdn/1.0.0/img/champion/Sona.png`,
          portraitUrl: `${baseUrl}/cdn/img/champion/loading/Sona_0.jpg`,
        },
      ]);
      expect(riot.requests).toEqual([
        {
          path: PATH,
          key: KEY,
        },
      ]);
    });

    it('asks Riot once an hour', async () => {
      riot.reply(PATH, OK);
      await get().expect(200);
      pass(59 * 60);
      await get().expect(200);
      expect(riot.requests).toHaveLength(1);

      pass(60);
      await get().expect(200);
      expect(riot.requests).toHaveLength(2);
    });

    it('asks Riot once for requests that arrive together', async () => {
      riot.reply(PATH, { ...OK, delayMs: 100 });

      await Promise.all([get().expect(200), get().expect(200), get().expect(200)]);

      expect(riot.requests).toHaveLength(1);
    });

    it('shows a new synchronisation without asking Riot again', async () => {
      riot.reply(PATH, OK);
      await get().expect(200);
      await app.get(DataSource).query(`UPDATE champions SET name = 'Zed' WHERE id = 'Ahri'`);

      const response = await get().expect(200);

      expect(names((response.body as { champions: { name: string }[] }).champions)).toEqual([
        'Annie',
        'Wukong',
        'Zed',
      ]);
      expect(riot.requests).toHaveLength(1);
    });

    it.each<[string, RiotReply]>([
      ['a 500', { status: 500 }],
      ['a dropped connection', { hangUp: true }],
    ])('tries again after %s', async (_case, failure) => {
      riot.reply(PATH, failure, OK);

      await get().expect(200);

      expect(riot.requests).toHaveLength(2);
    });

    it.each<[string, RiotReply, string]>([
      [
        'is down',
        {
          status: 502,
          raw: '<html>',
        },
        `${ROUTE} answered 502`,
      ],
      ['drops the connection', { hangUp: true }, `${ROUTE} could not be read (ECONNRESET)`],
    ])('gives up after two attempts when Riot %s', async (_case, failure, message) => {
      riot.reply(PATH, failure);

      const response = await unavailable();

      expect(response.headers['retry-after']).toBeUndefined();
      expect(riot.requests).toHaveLength(2);
      expect(logged).toEqual([message]);
    });

    it('limits the time of an answer that arrives byte by byte', async () => {
      const timeout = AbortSignal.timeout.bind(AbortSignal);
      const signals = jest.spyOn(AbortSignal, 'timeout').mockImplementation(() => timeout(100));
      riot.reply(PATH, { dripping: true });

      await unavailable();

      expect(signals.mock.calls).toEqual([[5000], [5000]]);
      expect(riot.requests).toHaveLength(2);
      expect(logged).toEqual([`${ROUTE} could not be read in time`]);
    });

    it.each<[string, RiotReply, string]>([
      ['not JSON', { raw: '<html>' }, 'answered a body that is not JSON'],
      ['missing a field', { body: { sr: [1] } }, 'has an unexpected format at "newplayer"'],
      [
        'of another type',
        {
          body: {
            sr: ['1'],
            newplayer: [],
          },
        },
        'has an unexpected format at "sr.0"',
      ],
      ['a 400', { status: 400 }, 'answered 400'],
      [
        'a redirect',
        {
          status: 302,
          headers: { location: '/elsewhere' },
        },
        'answered 302',
      ],
      ['a 401', { status: 401 }, 'was not answered: the API key was rejected'],
      ['a 403', { status: 403 }, 'was not answered: the API key was rejected'],
    ])('does not try again when the answer is %s', async (_case, reply, reason) => {
      riot.reply(PATH, reply);

      await unavailable();

      expect(riot.requests).toHaveLength(1);
      expect(logged).toEqual([`${ROUTE} ${reason}`]);
    });

    it('answers 503 without a rotation', async () => {
      riot.reply(PATH, { status: 404 });

      await unavailable();
    });

    it('does not keep a failure', async () => {
      riot.reply(PATH, { status: 400 }, OK);

      await unavailable();
      await get().expect(200);
    });

    it('stops calling after a 429 for as long as Riot asks', async () => {
      riot.reply(PATH, RATE_LIMITED, OK);

      const first = await unavailable();
      expect(first.headers['retry-after']).toBe('30');
      pass(20);
      const second = await unavailable();
      expect(Number(second.headers['retry-after'])).toBeLessThanOrEqual(10);
      expect(riot.requests).toHaveLength(1);

      pass(10);
      await get().expect(200);
      expect(riot.requests).toHaveLength(2);
    });

    it.each([
      ['no header', undefined, '10'],
      ['a date', 'Wed, 21 Oct 2026 07:28:00 GMT', '10'],
      ['a negative number', '-5', '10'],
      ['an hour', '3600', '600'],
    ])('bounds the pause of a 429 with %s', async (_case, header, seconds) => {
      riot.reply(PATH, {
        status: 429,
        headers: header === undefined ? {} : { 'retry-after': header },
      });

      const response = await unavailable();

      expect(response.headers['retry-after']).toBe(seconds);
      expect(riot.requests).toHaveLength(1);
    });

    describe('through the wrapper', () => {
      const call = (host: string) =>
        app.get(RiotWrapper, { strict: false }).get(
          {
            host,
            path: '/players/secret-puuid',
            route: '/players/{puuid}',
          },
          Joi.object<object>(),
        );

      it('pauses only the host that answered 429', async () => {
        riot.reply('/kr/players/secret-puuid', RATE_LIMITED);
        riot.reply('/euw1/players/secret-puuid', { body: {} });

        await expect(call('kr')).rejects.toMatchObject({ code: 'riot_unavailable' });

        await expect(call('euw1')).resolves.toEqual({});
      });

      it('answers null for what Riot does not have', async () => {
        await expect(call('na1')).resolves.toBeNull();
        expect(riot.requests).toHaveLength(1);
      });

      it('logs the route, never the path', async () => {
        riot.reply('/br1/players/secret-puuid', { status: 400 });

        await expect(call('br1')).rejects.toMatchObject({ code: 'riot_unavailable' });

        expect(logged).toEqual(['/players/{puuid} answered 400']);
      });
    });
  });

  describe('without an API key', () => {
    beforeAll(async () => {
      await resetDatabase(app.get(DataSource));
      await app.close();
      app = await createTestApp({ RIOT_API_URL: riotUrl });
    });

    it('starts, and answers 503 without calling Riot', async () => {
      await request(app.getHttpServer()).get('/health/ready').expect(200);

      await unavailable();

      expect(riot.requests).toEqual([]);
    });
  });

  describe('past the rate limit', () => {
    beforeAll(async () => {
      await app.close();
      app = await createTestApp({ RIOT_RATE_LIMIT: '1' });
    });

    it('answers 429', async () => {
      await get().expect(503);

      const response = await get().expect(429);

      expect(response.body).toMatchObject({ code: 'too_many_requests' });
    });
  });
});
