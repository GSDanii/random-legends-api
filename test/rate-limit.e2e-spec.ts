import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createTestApp } from '#test/support/app';
import { authClient } from '#test/support/auth';

const loginFrom = async (app: NestExpressApplication, forwardedFor: string): Promise<number> => {
  const response = await request(app.getHttpServer())
    .post('/api/v1/auth/login')
    .set('X-Forwarded-For', forwardedFor)
    .send({});
  return response.status;
};

describe('Rate limit', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp({ AUTH_RATE_LIMIT: '2' });
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(['register', 'login', 'refresh'])('answers 429 on %s past the limit', async (route) => {
    const api = authClient(app);
    await api.post(route, {}).expect(400);
    await api.post(route, {}).expect(400);

    const response = await api
      .post(route, {})
      .expect(429)
      .expect('Content-Type', /application\/problem\+json/);

    expect(response.body).toMatchObject({
      status: 429,
      code: 'too_many_requests',
    });
  });
});

describe('Rate limit behind a proxy', () => {
  let app: NestExpressApplication;

  afterEach(async () => {
    await app.close();
  });

  it('ignores the forwarded address by default', async () => {
    app = await createTestApp({ AUTH_RATE_LIMIT: '1' });

    expect(await loginFrom(app, '203.0.113.1')).toBe(400);
    expect(await loginFrom(app, '203.0.113.2')).toBe(429);
  });

  it('counts each client apart when the proxy is trusted', async () => {
    app = await createTestApp({
      AUTH_RATE_LIMIT: '1',
      TRUST_PROXY_HOPS: '1',
    });

    expect(await loginFrom(app, '203.0.113.1')).toBe(400);
    expect(await loginFrom(app, '203.0.113.2')).toBe(400);
    expect(await loginFrom(app, '203.0.113.1')).toBe(429);
  });

  it('does not let a client choose its address', async () => {
    app = await createTestApp({
      AUTH_RATE_LIMIT: '1',
      TRUST_PROXY_HOPS: '1',
    });

    expect(await loginFrom(app, '198.51.100.1, 203.0.113.1')).toBe(400);
    expect(await loginFrom(app, '198.51.100.2, 203.0.113.1')).toBe(429);
  });
});
