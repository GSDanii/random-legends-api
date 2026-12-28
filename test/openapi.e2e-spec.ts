import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createTestApp } from './support/app';

interface Operation {
  responses: Record<string, { content?: Record<string, { schema?: object }> }>;
}

describe('OpenAPI document', () => {
  let app: NestExpressApplication;
  let paths: Record<string, Record<string, Operation>>;

  beforeAll(async () => {
    app = await createTestApp();
    const response = await request(app.getHttpServer()).get('/docs-json').expect(200);
    ({ paths } = response.body as { paths: typeof paths });
  });

  afterAll(async () => {
    await app.close();
  });

  it.each([
    ['get', '/api/v1/champions', ['200', '400']],
    ['get', '/api/v1/champions/{id}', ['200', '404']],
    ['get', '/api/v1/random-build', ['200', '400', '503']],
    ['get', '/api/v1/users/me/favourite-champions', ['200', '400', '401']],
    ['put', '/api/v1/users/me/favourite-champions/{id}', ['204', '401', '404']],
    ['delete', '/api/v1/users/me/favourite-champions/{id}', ['204', '401']],
  ])('documents %s %s', (method, path, statuses) => {
    const responses = paths[path]?.[method]?.responses ?? {};

    expect(Object.keys(responses).sort()).toEqual(statuses);
    for (const status of statuses.filter((code) => code !== '204')) {
      const type = status === '200' ? 'application/json' : 'application/problem+json';
      expect(responses[status]?.content?.[type]?.schema).toBeDefined();
    }
  });
});
