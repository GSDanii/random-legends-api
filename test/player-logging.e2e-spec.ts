import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createTestApp } from '#test/support/app';
import { signUp } from '#test/support/auth';
import { FakeRiot } from '#test/support/riot';

const KEY = 'RGAPI-sentinel-key';
const PUUID = 'sentinel-puuid';
const NAME = 'SentinelName';
const ACCOUNT = '/api/v1/users/me/riot-account';

// Its own file: the logger is built once per process, so capturing it has to come first.
describe('Player logs', () => {
  const riot = new FakeRiot();
  let app: NestExpressApplication;
  let output = '';

  beforeAll(async () => {
    jest.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      output += String(chunk);
      return true;
    });
    app = await createTestApp({
      LOG_LEVEL: 'trace',
      RIOT_API_URL: await riot.start(),
      RIOT_API_KEY: KEY,
    });
  });

  afterAll(async () => {
    await app.close();
    await riot.stop();
    jest.restoreAllMocks();
  });

  it('never show the key, the player id or the Riot ID', async () => {
    const { accessToken } = await signUp(app, 'alice');
    const responses: string[] = [];
    const send = async (method: 'get' | 'put', path: string, body?: object) => {
      const response = await request(app.getHttpServer())
        [method](path)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(body);
      responses.push(response.text);
      return response.status;
    };
    const link = (platform = 'euw1') =>
      send('put', ACCOUNT, {
        gameName: NAME,
        tagLine: 'EUW',
        platform,
      });
    const account = `/europe/riot/account/v1/accounts/by-riot-id/${NAME}/EUW`;
    const ids = `/europe/lol/match/v5/matches/by-puuid/${PUUID}/ids?type=ranked&start=0&count=5`;
    riot.reply(
      account,
      { status: 500 },
      { status: 500 },
      {
        body: {
          puuid: PUUID,
          gameName: NAME,
          tagLine: 'EUW',
        },
      },
    );
    riot.reply(`/euw1/lol/summoner/v4/summoners/by-puuid/${PUUID}`, { body: { puuid: PUUID } });
    riot.reply(ids, { body: ['M1'] });
    riot.reply('/europe/lol/match/v5/matches/M1', { raw: '<html>' });
    riot.reply(`/euw1/lol/league/v4/entries/by-puuid/${PUUID}`, { status: 403 }, { status: 429 });

    await expect(link()).resolves.toBe(503);
    await expect(link()).resolves.toBe(204);
    await expect(send('get', `${ACCOUNT}/matches`)).resolves.toBe(503);
    await expect(send('get', `${ACCOUNT}/league`)).resolves.toBe(503);
    await expect(send('get', `${ACCOUNT}/league`)).resolves.toBe(503);
    await expect(link('euw9')).resolves.toBe(400);

    for (const logged of [
      '/matches',
      'answered 500',
      'the API key was rejected',
      'answered 429',
      'not JSON',
    ]) {
      expect(output).toContain(logged);
    }
    for (const secret of [KEY, PUUID, NAME]) {
      expect(output + JSON.stringify(responses)).not.toContain(secret);
    }
  });
});
