import { Logger } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { parseSyncEnv } from '#/config/env';
import { createTestApp } from '#test/support/app';
import { signUp } from '#test/support/auth';
import { syncOutcome } from '#test/support/catalog';
import { FakeDataDragon } from '#test/support/data-dragon';
import { resetDatabase } from '#test/support/database';
import { FakeRiot, type RiotReply } from '#test/support/riot';

const KEY = 'RGAPI-sentinel-key';
const PUUID = 'sentinel-puuid';
const NAME = 'SentinelName';
const ACCOUNT = '/api/v1/users/me/riot-account';
const LEAGUE = `${ACCOUNT}/league`;
const MATCHES = `${ACCOUNT}/matches`;

const riotId = (name: string, tag: string, region = 'europe') =>
  `/${region}/riot/account/v1/accounts/by-riot-id/${name}/${tag}`;
const summonerPath = (puuid: string, platform = 'euw1') =>
  `/${platform}/lol/summoner/v4/summoners/by-puuid/${puuid}`;
const leaguePath = (puuid = PUUID, platform = 'euw1') =>
  `/${platform}/lol/league/v4/entries/by-puuid/${puuid}`;
const idsPath = (puuid = PUUID, query = 'type=ranked&start=0&count=5', region = 'europe') =>
  `/${region}/lol/match/v5/matches/by-puuid/${puuid}/ids?${query}`;
const matchPath = (id: string, region = 'europe') => `/${region}/lol/match/v5/matches/${id}`;

const participant = (puuid: string, overrides: object = {}) => ({
  puuid,
  championId: 103,
  teamPosition: 'MIDDLE',
  win: true,
  gameEndedInEarlySurrender: false,
  kills: 7,
  deaths: 2,
  assists: 9,
  totalMinionsKilled: 180,
  neutralMinionsKilled: 12,
  totalDamageDealtToChampions: 24_500,
  goldEarned: 13_200,
  item0: 3089,
  item1: 0,
  item2: 1001,
  item3: 0,
  item4: 0,
  item5: 0,
  item6: 3340,
  teamId: 100,
  riotIdGameName: `Name of ${puuid}`,
  riotIdTagline: 'EUW',
  summonerName: 'ignored',
  ...overrides,
});

const match = (
  id: string,
  {
    info = {},
    player = {},
    puuid = PUUID,
  }: { info?: object; player?: object; puuid?: string } = {},
): RiotReply => ({
  body: {
    metadata: {
      matchId: id,
      dataVersion: '2',
    },
    info: {
      gameDuration: 1800,
      gameStartTimestamp: Date.parse('2026-12-01T10:00:00.000Z'),
      gameEndTimestamp: Date.parse('2026-12-01T10:30:00.000Z'),
      queueId: 420,
      participants: [participant('someone-else', { kills: 99 }), participant(puuid, player)],
      ...info,
    },
  },
});

const entry = (queueType: string, overrides: object = {}) => ({
  queueType,
  tier: 'GOLD',
  rank: 'II',
  leaguePoints: 40,
  wins: 10,
  losses: 8,
  hotStreak: false,
  ...overrides,
});

interface Matches {
  items: { id: string; champion: { id: string } | null }[];
}

describe('Player', () => {
  const dataDragon = new FakeDataDragon();
  const riot = new FakeRiot();
  const now = Date.now.bind(Date);
  let elapsed = 0;
  let riotUrl: string;
  let baseUrl: string;
  let app: NestExpressApplication;
  let database: DataSource;
  let token: string;
  let logged: string[];

  const pass = (seconds: number) => (elapsed += seconds * 1000);
  const server = () => request(app.getHttpServer());
  const bearer = (as: string) => ({ Authorization: `Bearer ${as}` });
  const get = (path: string, as = token) => server().get(path).set(bearer(as));
  const link = (body: object = {}, as = token) =>
    server()
      .put(ACCOUNT)
      .set(bearer(as))
      .send({
        gameName: NAME,
        tagLine: 'EUW',
        platform: 'euw1',
        ...body,
      });
  const unlink = (as = token) => server().delete(ACCOUNT).set(bearer(as));
  const newUser = async (name: string) => (await signUp(app, name)).accessToken;
  const riotHasPlayer = (puuid = PUUID, name = NAME, platform = 'euw1') => {
    riot.reply(riotId(name, 'EUW'), {
      body: {
        puuid,
        gameName: name,
        tagLine: 'EUW',
      },
    });
    riot.reply(summonerPath(puuid, platform), { body: { puuid, summonerLevel: 30 } });
  };
  const riotHasMatches = (...ids: string[]) => {
    riot.reply(idsPath(), { body: ids });
    for (const id of ids) riot.reply(matchPath(id), match(id));
  };
  const linked = async (puuid = PUUID, as = token) => {
    riotHasPlayer(puuid);
    await link({}, as).expect(204);
    riot.requests.length = 0;
  };
  const idsOf = ({ body }: request.Response) => (body as Matches).items.map(({ id }) => id);
  const savedIds = async () => {
    const rows = await database.query<{ id: string }[]>(
      'SELECT match_id AS id FROM player_matches ORDER BY match_id',
    );
    return rows.map(({ id }) => id);
  };
  const paths = () => riot.requests.map(({ path }) => path);
  const arrives = async (path: string) => {
    while (!paths().includes(path)) await new Promise((resolve) => setTimeout(resolve, 5));
  };
  const sync = async () => {
    const env = parseSyncEnv({ ...process.env, DATA_DRAGON_URL: baseUrl });
    await expect(syncOutcome(env)).resolves.toMatchObject({ ok: true });
  };
  const start = (overrides: NodeJS.ProcessEnv = {}) =>
    createTestApp({
      DATA_DRAGON_URL: baseUrl,
      RIOT_API_URL: riotUrl,
      RIOT_API_KEY: KEY,
      ...overrides,
    });

  beforeAll(async () => {
    baseUrl = await dataDragon.start();
    riotUrl = await riot.start();
    app = await start();
    database = app.get(DataSource);
  });

  beforeEach(async () => {
    riot.reset();
    pass(2 * 60 * 60);
    jest.spyOn(Date, 'now').mockImplementation(() => now() + elapsed);
    logged = [];
    for (const level of ['error', 'warn'] as const) {
      jest.spyOn(Logger.prototype, level).mockImplementation((...messages: string[]) => {
        logged.push(messages.map((message) => JSON.stringify(message)).join(' '));
      });
    }
    await resetDatabase(database);
    await sync();
    token = await newUser('alice');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
    await riot.stop();
    await dataDragon.stop();
  });

  it.each([
    ['put', ACCOUNT],
    ['get', ACCOUNT],
    ['delete', ACCOUNT],
    ['get', LEAGUE],
    ['get', MATCHES],
  ] as const)('requires a token to %s %s', async (method, path) => {
    const response = await server()[method](path).expect(401);

    expect(response.body).toMatchObject({ code: 'unauthenticated' });
    expect(riot.requests).toEqual([]);
  });

  describe('account', () => {
    it('links, shows and unlinks it', async () => {
      riot.reply(riotId('hide%20on%20bush', 'euw'), {
        body: {
          puuid: PUUID,
          gameName: 'Hide on bush',
          tagLine: 'EUW',
        },
      });
      riot.reply(summonerPath(PUUID), { body: { puuid: PUUID } });

      await link({
        gameName: ' hide on bush ',
        tagLine: 'euw',
      }).expect(204);
      const response = await get(ACCOUNT).expect(200);

      expect(response.body).toEqual({
        gameName: 'Hide on bush',
        tagLine: 'EUW',
        platform: 'euw1',
        linkedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT/) as string,
      });
      expect(paths()).toEqual([riotId('hide%20on%20bush', 'euw'), summonerPath(PUUID)]);

      await unlink().expect(204);
      await unlink().expect(204);
      const gone = await get(ACCOUNT).expect(404);
      expect(gone.body).toMatchObject({ code: 'riot_account_not_linked' });
    });

    it('keeps what was sent when Riot leaves the names out', async () => {
      riot.reply(riotId(NAME, 'EUW'), { body: { puuid: PUUID } });
      riot.reply(summonerPath(PUUID), { body: { puuid: PUUID } });

      await link().expect(204);

      const response = await get(ACCOUNT).expect(200);
      expect(response.body).toMatchObject({
        gameName: NAME,
        tagLine: 'EUW',
      });
    });

    it.each([
      ['oc1', 'asia'],
      ['na1', 'americas'],
      ['kr', 'asia'],
    ])('asks for an account of %s in %s', async (platform, region) => {
      riot.reply(riotId(NAME, 'EUW', region), { body: { puuid: PUUID } });
      riot.reply(summonerPath(PUUID, platform), { body: { puuid: PUUID } });

      await link({ platform }).expect(204);
    });

    it('sends a Korean name as one encoded segment', async () => {
      const name = encodeURIComponent('페이커 선수');
      riot.reply(riotId(name, 'EUW'), { body: { puuid: PUUID } });
      riot.reply(summonerPath(PUUID), { body: { puuid: PUUID } });

      await link({ gameName: '페이커 선수' }).expect(204);
    });

    it('encodes what Riot sends back before putting it in a path', async () => {
      riot.reply(riotId(NAME, 'EUW'), { body: { puuid: 'a/b?c' } });
      riot.reply(summonerPath('a%2Fb%3Fc'), { body: { puuid: 'a/b?c' } });
      riot.reply(leaguePath('a%2Fb%3Fc'), { body: [] });
      riot.reply(idsPath('a%2Fb%3Fc'), { body: ['x/../y?z'] });
      riot.reply(matchPath('x%2F..%2Fy%3Fz'), match('x/../y?z', { puuid: 'a/b?c' }));

      await link().expect(204);
      await get(LEAGUE).expect(200);
      const response = await get(MATCHES).expect(200);

      expect(idsOf(response)).toEqual(['x/../y?z']);
    });

    it.each(['a/b/c', 'what?', '../..', 'ab'])('rejects the name %s', async (gameName) => {
      const response = await link({ gameName }).expect(400);

      expect(response.body).toMatchObject({ code: 'invalid_riot_id' });
      expect(riot.requests).toEqual([]);
    });

    it.each([
      ['an unknown platform', { platform: 'euw9' }],
      ['a missing name', { gameName: undefined }],
      ['a user id', { userId: '7b6f4f0e-9a55-4c3e-8a57-2f6f3a1d9c10' }],
    ])('rejects %s', async (_case, body) => {
      const response = await link(body).expect(400);

      expect(response.body).toMatchObject({ code: 'validation_failed' });
      expect(riot.requests).toEqual([]);
    });

    it.each([
      ['there is no such Riot ID', riotId(NAME, 'EUW')],
      ['the player is not on the platform', summonerPath(PUUID)],
    ])('answers 404 when %s', async (_case, missing) => {
      riotHasPlayer();
      riot.reply(missing, { status: 404 });

      const response = await link().expect(404);

      expect(response.body).toMatchObject({ code: 'player_not_found' });
      await get(ACCOUNT).expect(404);
    });

    it('links both of two requests sent at once', async () => {
      riotHasPlayer();
      riotHasPlayer('other-puuid', 'Other');

      for (let round = 0; round < 10; round += 1) {
        await unlink().expect(204);
        await Promise.all([link().expect(204), link().expect(204)]);
        await unlink().expect(204);
        await Promise.all([link().expect(204), link({ gameName: 'Other' }).expect(204)]);
      }
    });

    it('answers 401 once the user is gone', async () => {
      riotHasPlayer();
      await database.query('DELETE FROM users');

      const response = await link().expect(401);

      expect(response.body).toMatchObject({ code: 'unauthenticated' });
    });

    it('keeps the matches when the same player is linked again', async () => {
      await linked();
      riotHasMatches('M1');
      await get(MATCHES).expect(200);

      riot.reply(riotId('Renamed', 'EUW'), {
        body: {
          puuid: PUUID,
          gameName: 'Renamed',
        },
      });
      await link({ gameName: 'Renamed' }).expect(204);

      const response = await get(ACCOUNT).expect(200);
      expect(response.body).toMatchObject({ gameName: 'Renamed' });
      await expect(savedIds()).resolves.toEqual(['M1']);
    });

    it.each([
      ['another player is linked', () => link({ gameName: 'Other' }).expect(204)],
      ['the account is unlinked', () => unlink().expect(204)],
    ])('drops the matches when %s', async (_case, change) => {
      await linked();
      riotHasMatches('M1');
      await get(MATCHES).expect(200);
      riotHasPlayer('other-puuid', 'Other');

      await change();

      await expect(savedIds()).resolves.toEqual([]);
    });
  });

  describe('league', () => {
    beforeEach(async () => {
      await linked();
    });

    it('lists solo before flex and leaves the other queues out', async () => {
      riot.reply(leaguePath(), {
        body: [
          entry('CHERRY', {
            tier: undefined,
            rank: undefined,
          }),
          entry('RANKED_FLEX_SR'),
          entry('RANKED_SOLO_5x5', {
            tier: 'PLATINUM',
            rank: 'IV',
            leaguePoints: 1,
          }),
        ],
      });

      const response = await get(LEAGUE).expect(200);

      expect(response.body).toEqual({
        items: [
          {
            queue: 'SOLO',
            tier: 'PLATINUM',
            division: 'IV',
            points: 1,
            wins: 10,
            losses: 8,
          },
          {
            queue: 'FLEX',
            tier: 'GOLD',
            division: 'II',
            points: 40,
            wins: 10,
            losses: 8,
          },
        ],
      });
    });

    it.each(['MASTER', 'GRANDMASTER', 'CHALLENGER'])('has no division in %s', async (tier) => {
      riot.reply(leaguePath(), { body: [entry('RANKED_SOLO_5x5', { tier, rank: 'I' })] });

      const response = await get(LEAGUE).expect(200);

      expect(response.body).toMatchObject({ items: [{ tier, division: null }] });
    });

    it('is empty for an unranked player', async () => {
      riot.reply(leaguePath(), { body: [] });

      const response = await get(LEAGUE).expect(200);

      expect(response.body).toEqual({ items: [] });
    });

    it('asks Riot once a minute for each platform', async () => {
      riot.reply(leaguePath(), { body: [] });
      riot.reply(leaguePath(PUUID, 'na1'), { body: [] });
      riot.reply(riotId(NAME, 'EUW', 'americas'), { body: { puuid: PUUID } });
      riot.reply(summonerPath(PUUID, 'na1'), { body: { puuid: PUUID } });
      await get(LEAGUE).expect(200);
      pass(59);
      await get(LEAGUE).expect(200);
      expect(riot.requests).toHaveLength(1);

      pass(1);
      await get(LEAGUE).expect(200);
      expect(riot.requests).toHaveLength(2);

      await link({ platform: 'na1' }).expect(204);
      await get(LEAGUE).expect(200);
      expect(paths().at(-1)).toBe(leaguePath(PUUID, 'na1'));
    });

    it.each<[string, RiotReply]>([
      ['down', { status: 503 }],
      ['dropping the connection', { hangUp: true }],
      ['answering something else', { body: { entries: [] } }],
      ['answering a field short', { body: [entry('RANKED_SOLO_5x5', { wins: undefined })] }],
      ['rejecting the key', { status: 403 }],
      ['without the list', { status: 404 }],
    ])('answers 503 with Riot %s', async (_case, reply) => {
      riot.reply(leaguePath(), reply);

      const response = await get(LEAGUE).expect(503);

      expect(response.body).toMatchObject({ code: 'riot_unavailable' });
    });

    it('answers 503 when Riot is too slow', async () => {
      const timeout = AbortSignal.timeout.bind(AbortSignal);
      jest.spyOn(AbortSignal, 'timeout').mockImplementation(() => timeout(100));
      riot.reply(leaguePath(), { dripping: true });

      await get(LEAGUE).expect(503);
    });

    it('answers when the second attempt works', async () => {
      riot.reply(leaguePath(), { status: 500 }, { body: [] });

      await get(LEAGUE).expect(200);
    });

    it.each([
      ['as long as Riot asks', { 'retry-after': '30' }, 30],
      ['ten seconds by default', {}, 10],
    ])('stops calling after a 429 for %s', async (_case, headers, seconds) => {
      riot.reply(leaguePath(), { status: 429, headers }, { body: [] });

      const first = await get(LEAGUE).expect(503);
      expect(first.headers['retry-after']).toBe(String(seconds));
      await get(LEAGUE).expect(503);
      expect(riot.requests).toHaveLength(1);

      pass(seconds);
      await get(LEAGUE).expect(200);
      expect(riot.requests).toHaveLength(2);
    });

    it('shares the pause with the champion rotation', async () => {
      riot.reply('/euw1/lol/platform/v3/champion-rotations', { status: 429 });
      await server().get('/api/v1/champion-rotation').expect(503);

      await get(LEAGUE).expect(503);

      expect(riot.requests).toHaveLength(1);
    });
  });

  describe('matches', () => {
    beforeEach(async () => {
      await linked();
    });

    it('translates a match', async () => {
      riotHasMatches('M1');

      const response = await get(MATCHES).expect(200);

      expect(response.body).toEqual({
        items: [
          {
            id: 'M1',
            champion: {
              id: 'Ahri',
              name: 'Ahri',
              imageUrl: `${baseUrl}/cdn/1.0.0/img/champion/Ahri.png`,
            },
            queueId: 420,
            position: 'MIDDLE',
            win: true,
            remake: false,
            kills: 7,
            deaths: 2,
            assists: 9,
            minions: 192,
            items: [3089, 1001, 3340].map((id) => ({
              id,
              name: null,
              imageUrl: `${baseUrl}/cdn/1.0.0/img/item/${id}.png`,
            })),
            durationSeconds: 1800,
            startedAt: '2026-12-01T10:00:00.000Z',
          },
        ],
        page: 1,
        pageSize: 5,
      });
      const again = await get(MATCHES).expect(200);
      expect(again.body).toEqual(response.body);
    });

    it('translates an old match without lanes and with an unknown champion', async () => {
      riotHasMatches('M1');
      riot.reply(
        matchPath('M1'),
        match('M1', {
          info: {
            gameDuration: 1_234_567,
            gameEndTimestamp: undefined,
            queueId: 450,
          },
          player: {
            teamPosition: '',
            championId: 999,
            gameEndedInEarlySurrender: true,
          },
        }),
      );

      const response = await get(MATCHES).expect(200);

      expect(response.body).toMatchObject({
        items: [
          {
            champion: null,
            position: null,
            remake: true,
            durationSeconds: 1235,
          },
        ],
      });
    });

    it('asks for the page and type requested', async () => {
      riot.reply(idsPath(PUUID, 'type=normal&start=6&count=3'), { body: [] });

      const response = await get(`${MATCHES}?type=normal&page=3&pageSize=3`).expect(200);

      expect(response.body).toEqual({
        items: [],
        page: 3,
        pageSize: 3,
      });
    });

    it('asks oc1 matches in sea', async () => {
      riot.reply(riotId(NAME, 'EUW', 'asia'), { body: { puuid: PUUID } });
      riot.reply(summonerPath(PUUID, 'oc1'), { body: { puuid: PUUID } });
      await link({ platform: 'oc1' }).expect(204);
      riot.reply(idsPath(PUUID, 'type=ranked&start=0&count=5', 'sea'), { body: ['M1'] });
      riot.reply(matchPath('M1', 'sea'), match('M1'));

      const response = await get(MATCHES).expect(200);

      expect(idsOf(response)).toEqual(['M1']);
    });

    it.each(['type=custom', 'page=0', 'page=10001', 'pageSize=11', 'pageSize=0', 'count=50'])(
      'rejects %s',
      async (query) => {
        const response = await get(`${MATCHES}?${query}`).expect(400);

        expect(response.body).toMatchObject({ code: 'validation_failed' });
        expect(riot.requests).toEqual([]);
      },
    );

    it('keeps the order of Riot, and downloads only the new ones', async () => {
      riotHasMatches('M2', 'M1');
      riot.reply(matchPath('M2'), { ...match('M2'), delayMs: 50 });
      const first = await get(MATCHES).expect(200);
      expect(idsOf(first)).toEqual(['M2', 'M1']);
      riot.requests.length = 0;

      await get(MATCHES).expect(200);
      expect(paths()).toEqual([idsPath()]);

      riotHasMatches('M3', 'M2', 'M1');
      riot.requests.length = 0;
      const next = await get(MATCHES).expect(200);
      expect(idsOf(next)).toEqual(['M3', 'M2', 'M1']);
      expect(paths()).toEqual([idsPath(), matchPath('M3')]);
    });

    it('asks for the missing ones at the same time', async () => {
      const ids = ['M1', 'M2', 'M3', 'M4', 'M5'];
      riotHasMatches(...ids);
      for (const id of ids) riot.reply(matchPath(id), { ...match(id), delayMs: 500 });
      const started = performance.now();

      await get(MATCHES).expect(200);

      expect(performance.now() - started).toBeLessThan(2000);
    });

    it('keeps what was downloaded when one fails', async () => {
      riotHasMatches('M1', 'M2', 'M3');
      riot.reply(matchPath('M1'), { status: 400 }, match('M1'));
      riot.reply(matchPath('M3'), { ...match('M3'), delayMs: 100 });

      await get(MATCHES).expect(503);
      await expect(savedIds()).resolves.toEqual(['M2', 'M3']);
      riot.requests.length = 0;

      await get(MATCHES).expect(200);
      expect(paths()).toEqual([idsPath(), matchPath('M1')]);
    });

    it('answers two requests that download the same match at once', async () => {
      riotHasMatches('M1');
      riot.reply(matchPath('M1'), { ...match('M1'), delayMs: 100 });

      await Promise.all([get(MATCHES).expect(200), get(MATCHES).expect(200)]);

      expect(paths().filter((path) => path === matchPath('M1'))).toHaveLength(2);
      await expect(savedIds()).resolves.toEqual(['M1']);
    });

    it('keeps the longest of the pauses that Riot asks for at once', async () => {
      riotHasMatches('M1', 'M2');
      riot.reply(matchPath('M1'), {
        status: 429,
        headers: { 'retry-after': '60' },
      });
      riot.reply(matchPath('M2'), {
        status: 429,
        delayMs: 100,
      });
      await get(MATCHES).expect(503);
      riot.requests.length = 0;

      pass(30);
      await get(MATCHES).expect(503);

      expect(riot.requests).toHaveLength(0);
    });

    it('leaves out custom games and matches that are gone or are of others', async () => {
      riotHasMatches('custom', 'own-queue', 'gone', 'foreign', 'M1');
      riot.reply(
        matchPath('own-queue'),
        match('own-queue', {
          info: {
            queueId: 3100,
            gameType: 'CUSTOM_GAME',
          },
        }),
      );
      riot.reply(matchPath('custom'), match('custom', { info: { queueId: 0 } }));
      riot.reply(matchPath('gone'), { status: 404 });
      riot.reply(matchPath('foreign'), match('foreign', { puuid: 'not-the-player' }));

      const response = await get(MATCHES).expect(200);

      expect(idsOf(response)).toEqual(['M1']);
      await expect(savedIds()).resolves.toEqual(['M1']);
    });

    it.each<[string, RiotReply]>([
      ['not valid', match('M1', { player: { kills: '7' } })],
      ['missing a field', match('M1', { player: { item6: undefined } })],
    ])('answers 503 to a match that is %s', async (_case, reply) => {
      riotHasMatches('M1');
      riot.reply(matchPath('M1'), reply);

      await get(MATCHES).expect(503);
    });

    it('keeps the data of two users with the same account apart', async () => {
      const bob = await newUser('bobby');
      await linked(PUUID, bob);
      riotHasMatches('M1');
      await get(MATCHES).expect(200);
      riot.requests.length = 0;

      await get(MATCHES, bob).expect(200);
      expect(paths()).toEqual([idsPath(), matchPath('M1')]);

      await unlink(bob).expect(204);
      riot.requests.length = 0;
      await get(MATCHES).expect(200);
      expect(paths()).toEqual([idsPath()]);
    });

    it.each([
      ['another player is linked', () => link({ gameName: 'Other' }).expect(204)],
      ['the account is unlinked', () => unlink().expect(204)],
    ])('does not mix accounts when %s during a download', async (_case, change) => {
      riotHasMatches('M1');
      riot.reply(matchPath('M1'), { ...match('M1'), delayMs: 300 });
      riotHasPlayer('other-puuid', 'Other');
      // A supertest request is only sent once it is awaited or given a callback.
      const pending = Promise.resolve(get(MATCHES));
      await arrives(matchPath('M1'));

      await change();

      const response = await pending;
      expect(response.status).toBe(409);
      expect(response.body).toMatchObject({ code: 'conflict' });
      await expect(savedIds()).resolves.toEqual([]);
    });

    it('answers 401 when the user is deleted during a download', async () => {
      riotHasMatches('M1');
      riot.reply(matchPath('M1'), { ...match('M1'), delayMs: 300 });
      const pending = Promise.resolve(get(MATCHES));
      await arrives(matchPath('M1'));

      await database.query('DELETE FROM users');

      const response = await pending;
      expect(response.status).toBe(401);
      expect(response.body).toMatchObject({ code: 'unauthenticated' });
    });
  });

  describe('a match and its players', () => {
    const ID = 'EUW1_1';
    const DETAIL = `${MATCHES}/${ID}`;
    const RIVAL = `${DETAIL}/participants/2`;
    const RIVAL_PUUID = 'rival-puuid';
    const rivalIds = idsPath(RIVAL_PUUID);

    beforeEach(async () => {
      await linked();
      riot.reply(
        matchPath(ID),
        match(ID, {
          info: {
            participants: [
              participant(PUUID, { roleBoundItem: 3006 }),
              participant(RIVAL_PUUID, {
                teamId: 200,
                win: false,
              }),
              participant('hidden-puuid', {
                riotIdGameName: '',
                riotIdTagline: '',
              }),
              participant('BOT', { teamId: 200 }),
            ],
          },
        }),
      );
    });

    it('shows everyone who played, and hides whom the game hides', async () => {
      const response = await get(DETAIL).expect(200);

      expect(response.body).toMatchObject({
        id: ID,
        queueId: 420,
        durationSeconds: 1800,
        startedAt: '2026-12-01T10:00:00.000Z',
        participants: [
          {
            number: 1,
            team: 100,
            isYou: true,
            riotId: {
              gameName: `Name of ${PUUID}`,
              tagLine: 'EUW',
            },
            champion: { id: 'Ahri' },
            damage: 24_500,
            gold: 13_200,
            items: [
              { id: 3089 },
              { id: 1001 },
              {
                id: 3006,
                name: 'Greaves',
              },
              {
                id: 3340,
                name: null,
              },
            ],
          },
          {
            number: 2,
            team: 200,
            isYou: false,
            win: false,
          },
          {
            number: 3,
            riotId: null,
          },
          {
            number: 4,
            riotId: null,
          },
        ],
      });
      expect(JSON.stringify(response.body)).not.toMatch(/"puuid"|hidden-puuid/);
      await expect(savedIds()).resolves.toEqual([]);
    });

    it('tells the teams of Arena apart', async () => {
      riot.reply(
        matchPath(ID),
        match(ID, {
          info: { queueId: 1700 },
          player: { playerSubteamId: 5 },
        }),
      );

      const response = await get(DETAIL).expect(200);

      expect(response.body).toMatchObject({ participants: [{ team: 100 }, { team: 5 }] });
    });

    it('downloads a match once in ten minutes', async () => {
      await get(DETAIL).expect(200);
      await get(DETAIL).expect(200);
      expect(paths()).toEqual([matchPath(ID)]);

      pass(600);
      await get(DETAIL).expect(200);
      expect(paths()).toHaveLength(2);
    });

    it.each<[string, RiotReply]>([
      ['does not exist', { status: 404 }],
      ['is a custom game', match(ID, { info: { queueId: 0 } })],
      [
        'is a custom game with its own queue',
        match(ID, {
          info: {
            queueId: 3100,
            gameType: 'CUSTOM_GAME',
          },
        }),
      ],
      ['was played by others', match(ID, { puuid: 'not-the-player' })],
    ])('answers the same 404 when the match %s', async (_case, reply) => {
      riot.reply(matchPath(ID), reply);

      for (const path of [DETAIL, RIVAL, `${RIVAL}/matches`]) {
        const response = await get(path).expect(404);
        expect(response.body).toMatchObject({ code: 'match_not_found' });
      }
    });

    it('finds a match that Riot was not ready to serve', async () => {
      riot.reply(matchPath(ID), { status: 404 }, match(ID));

      await get(DETAIL).expect(404);
      await get(DETAIL).expect(200);
    });

    it('asks for the rank where the match was played', async () => {
      riotHasPlayer(PUUID, NAME, 'eun1');
      await link({ platform: 'eun1' }).expect(204);
      riot.reply(leaguePath(RIVAL_PUUID), { body: [entry('RANKED_SOLO_5x5')] });

      const response = await get(RIVAL).expect(200);

      expect(response.body).toMatchObject({ league: [{ tier: 'GOLD' }] });
    });

    it('does not send Riot an id that cannot be a match', async () => {
      const response = await get(`${MATCHES}/${encodeURIComponent('../x')}`).expect(404);

      expect(response.body).toMatchObject({ code: 'match_not_found' });
      expect(riot.requests).toEqual([]);
    });

    it('stops showing it when another account is linked', async () => {
      await get(DETAIL).expect(200);
      riotHasPlayer('other-puuid', 'Other');
      await link({ gameName: 'Other' }).expect(204);

      await get(DETAIL).expect(404);
    });

    it('shows the rank of a rival', async () => {
      riot.reply(leaguePath(RIVAL_PUUID), { body: [entry('RANKED_SOLO_5x5')] });

      const response = await get(RIVAL).expect(200);

      expect(response.body).toEqual({
        riotId: {
          gameName: `Name of ${RIVAL_PUUID}`,
          tagLine: 'EUW',
        },
        league: [
          {
            queue: 'SOLO',
            tier: 'GOLD',
            division: 'II',
            points: 40,
            wins: 10,
            losses: 8,
          },
        ],
      });
    });

    it('shows the matches of a rival without saving them', async () => {
      riot.reply(rivalIds, { body: ['R1', 'custom'] });
      riot.reply(
        matchPath('R1'),
        match('R1', {
          puuid: RIVAL_PUUID,
          player: { kills: 21 },
        }),
      );
      riot.reply(
        matchPath('custom'),
        match('custom', {
          puuid: RIVAL_PUUID,
          info: { queueId: 0 },
        }),
      );

      const response = await get(`${RIVAL}/matches`).expect(200);

      expect(response.body).toMatchObject({
        items: [
          {
            id: 'R1',
            kills: 21,
          },
        ],
        page: 1,
        pageSize: 5,
      });
      expect(idsOf(response)).toEqual(['R1']);
      expect(JSON.stringify(response.body)).not.toContain('puuid');
      await expect(savedIds()).resolves.toEqual([]);
    });

    it.each([
      ['hidden', 3],
      ['a bot', 4],
      ['missing', 5],
      ['not a number', 'x'],
    ])('answers 404 to a player that is %s', async (_case, number) => {
      for (const path of ['', '/matches']) {
        const response = await get(`${DETAIL}/participants/${number}${path}`).expect(404);
        expect(response.body).toMatchObject({ code: 'participant_not_found' });
      }
      expect(paths()).toEqual([matchPath(ID)]);
    });

    it('rejects a page of a rival that is not valid', async () => {
      await get(`${RIVAL}/matches?pageSize=11`).expect(400);

      expect(riot.requests).toEqual([]);
    });

    it('answers 503 when Riot fails', async () => {
      riot.reply(leaguePath(RIVAL_PUUID), { status: 403 });
      riot.reply(rivalIds, { status: 403 });

      await get(RIVAL).expect(503);
      await get(`${RIVAL}/matches`).expect(503);
    });

    it.each([DETAIL, RIVAL, `${RIVAL}/matches`])('needs a token for %s', async (path) => {
      await server().get(path).expect(401);
    });
  });

  it.each([
    LEAGUE,
    MATCHES,
    `${MATCHES}/EUW1_1`,
    `${MATCHES}/EUW1_1/participants/2`,
    `${MATCHES}/EUW1_1/participants/2/matches`,
  ])('answers 404 to %s without an account', async (path) => {
    const response = await get(path).expect(404);

    expect(response.body).toMatchObject({ code: 'riot_account_not_linked' });
    expect(riot.requests).toEqual([]);
  });

  describe('without an API key', () => {
    beforeAll(async () => {
      await app.close();
      app = await start({ RIOT_API_KEY: '' });
      database = app.get(DataSource);
    });

    it('starts, and answers 503 without calling Riot', async () => {
      await server().get('/health/ready').expect(200);
      await database.query(
        `INSERT INTO riot_accounts
         SELECT id, 'puuid', 'name', 'tag', 'euw1', now() FROM users`,
      );

      await link().expect(503);
      await get(LEAGUE).expect(503);
      await get(MATCHES).expect(503);
      await get(ACCOUNT).expect(200);

      expect(riot.requests).toEqual([]);
    });
  });

  describe('past the rate limit', () => {
    beforeAll(async () => {
      await app.close();
      app = await start({ RIOT_RATE_LIMIT: '1' });
      database = app.get(DataSource);
    });

    it.each<[string, () => request.Test]>([
      ['linking', () => link()],
      ['the league', () => get(LEAGUE)],
      ['the matches', () => get(MATCHES)],
      ['a match', () => get(`${MATCHES}/EUW1_1`)],
      ['a rival', () => get(`${MATCHES}/EUW1_1/participants/2`)],
      ['the matches of a rival', () => get(`${MATCHES}/EUW1_1/participants/2/matches`)],
    ])('limits %s', async (_case, send) => {
      await send();

      const response = await send().expect(429);

      expect(response.body).toMatchObject({ code: 'too_many_requests' });
    });

    it('does not limit what does not call Riot', async () => {
      await get(ACCOUNT).expect(404);
      await get(ACCOUNT).expect(404);
      await unlink().expect(204);
      await unlink().expect(204);
    });
  });
});
