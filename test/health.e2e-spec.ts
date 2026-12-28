import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createTestApp } from '#test/support/app';

describe('Health', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('reports the process as live', async () => {
    const response = await request(app.getHttpServer()).get('/health/live').expect(200);

    expect(response.body).toMatchObject({ status: 'ok' });
  });

  it('reports ready while the database answers', async () => {
    const response = await request(app.getHttpServer()).get('/health/ready').expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      details: { database: { status: 'up' } },
    });
  });

  // Runs last: it closes the connection pool.
  it('answers 503 without a database, while staying live', async () => {
    const dataSource = app.get(DataSource);
    await dataSource.destroy();

    const response = await request(app.getHttpServer())
      .get('/health/ready')
      .expect(503)
      .expect('Content-Type', /application\/problem\+json/);
    expect(response.body).toMatchObject({
      status: 503,
      code: 'service_unavailable',
    });
    await request(app.getHttpServer()).get('/health/live').expect(200);

    await dataSource.initialize();
  });
});
