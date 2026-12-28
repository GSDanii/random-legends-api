import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { createTestApp } from '#test/support/app';

describe('HTTP conventions', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(['/api/v1/nope', '/nope'])('answers %s with a problem document', async (path) => {
    const response = await request(app.getHttpServer())
      .get(path)
      .expect(404)
      .expect('Content-Type', /application\/problem\+json/);

    expect(response.body).toEqual({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      code: 'not_found',
      detail: 'Not Found',
    });
  });

  it.each([
    ['malformed JSON', '{"a":', 400, 'bad_request'],
    ['an oversized body', JSON.stringify({ a: 'x'.repeat(60_000) }), 413, 'payload_too_large'],
  ])('rejects %s with a problem document', async (_case, body, status, code) => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/nope')
      .set('Content-Type', 'application/json')
      .send(body)
      .expect(status)
      .expect('Content-Type', /application\/problem\+json/);

    expect(response.body).toMatchObject({ status, code });
  });

  it('answers a generic 500 that hides the message of an unexpected error', async () => {
    const failure = new Error('secret connection string');
    const spy = jest.spyOn(app.get(DataSource), 'createQueryRunner').mockImplementationOnce(() => {
      throw failure;
    });
    try {
      const response = await request(app.getHttpServer()).get('/api/v1/champions').expect(500);

      expect(response.body).toEqual({
        type: 'about:blank',
        title: 'Internal Server Error',
        status: 500,
        code: 'internal_server_error',
        detail: 'Internal Server Error',
      });
    } finally {
      spy.mockRestore();
    }
  });

  it('serves the API documentation', async () => {
    await request(app.getHttpServer())
      .get('/docs')
      .expect(200)
      .expect('Content-Type', /text\/html/);

    const response = await request(app.getHttpServer()).get('/docs-json').expect(200);
    expect(response.body).toMatchObject({
      paths: {
        '/health/live': {},
        '/health/ready': {},
        '/api/v1/auth/login': {
          post: { responses: { 401: { content: { 'application/problem+json': {} } } } },
        },
      },
    });
  });
});
