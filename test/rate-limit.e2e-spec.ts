import type { NestExpressApplication } from '@nestjs/platform-express';
import { createTestApp } from '#test/support/app';
import { authClient } from '#test/support/auth';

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
