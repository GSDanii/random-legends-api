import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createTestApp } from '#test/support/app';

interface Operation {
  tags: string[];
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

  it('groups the endpoints by topic and not by controller', () => {
    const operations = Object.values(paths).flatMap((methods) => Object.values(methods));
    const tags = new Set(operations.flatMap((operation) => operation.tags));

    expect([...tags].sort()).toEqual([
      'auth',
      'builds',
      'champions',
      'comments',
      'favourites',
      'health',
      'player',
      'posts',
      'users',
    ]);
  });

  it('allows null among the bans of a team', async () => {
    const response = await request(app.getHttpServer()).get('/docs-json').expect(200);

    expect(response.body).toHaveProperty(
      'components.schemas.TeamResponse.properties.bans.items.nullable',
      true,
    );
  });

  it.each([
    ['get', '/api/v1/champions', ['200', '400']],
    ['get', '/api/v1/champions/{id}', ['200', '404']],
    ['get', '/api/v1/random-build', ['200', '400', '503']],
    ['get', '/api/v1/champion-rotation', ['200', '429', '503']],
    ['get', '/api/v1/users/me/favourite-champions', ['200', '400', '401']],
    ['put', '/api/v1/users/me/favourite-champions/{id}', ['204', '401', '404']],
    ['delete', '/api/v1/users/me/favourite-champions/{id}', ['204', '401']],
    ['put', '/api/v1/users/me/riot-account', ['204', '400', '401', '404', '429', '503']],
    ['get', '/api/v1/users/me/riot-account', ['200', '401', '404']],
    ['delete', '/api/v1/users/me/riot-account', ['204', '401']],
    ['get', '/api/v1/users/me/riot-account/league', ['200', '401', '404', '429', '503']],
    ['get', '/api/v1/users/me/riot-account/matches', ['200', '400', '401', '404', '429', '503']],
    ['get', '/api/v1/users/me/riot-account/matches/{matchId}', ['200', '401', '404', '429', '503']],
    [
      'get',
      '/api/v1/users/me/riot-account/matches/{matchId}/participants/{number}',
      ['200', '401', '404', '429', '503'],
    ],
    [
      'get',
      '/api/v1/users/me/riot-account/matches/{matchId}/participants/{number}/matches',
      ['200', '400', '401', '404', '429', '503'],
    ],
    ['get', '/api/v1/posts', ['200', '400']],
    ['post', '/api/v1/posts', ['201', '400', '401']],
    ['get', '/api/v1/posts/{id}', ['200', '404']],
    ['put', '/api/v1/posts/{id}', ['204', '400', '401', '403', '404']],
    ['delete', '/api/v1/posts/{id}', ['204', '401', '403', '404']],
    ['get', '/api/v1/posts/{id}/comments', ['200', '400', '404']],
    ['post', '/api/v1/posts/{id}/comments', ['201', '400', '401', '404', '409']],
    ['delete', '/api/v1/comments/{id}', ['204', '401', '403', '404']],
  ])('documents %s %s', (method, path, statuses) => {
    const responses = paths[path]?.[method]?.responses ?? {};

    expect(Object.keys(responses).sort()).toEqual(statuses);
    for (const status of statuses.filter((code) => code !== '204')) {
      const type = status.startsWith('2') ? 'application/json' : 'application/problem+json';
      expect(responses[status]?.content?.[type]?.schema).toBeDefined();
    }
  });
});
