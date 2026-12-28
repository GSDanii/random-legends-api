import {
  InvalidBuildError,
  InvalidPostBodyError,
  InvalidPostTitleError,
  UnknownChampionError,
  UnknownItemError,
} from '#/modules/community/domain/errors';
import {
  content,
  FakeClock,
  InMemoryPosts,
  InMemoryUnitOfWork,
} from '#/modules/community/testing/fakes';
import { CreatePostHandler } from './create-post.handler';

describe('CreatePostHandler', () => {
  let posts: InMemoryPosts;
  let handler: CreatePostHandler;

  beforeEach(() => {
    posts = new InMemoryPosts();
    handler = new CreatePostHandler(posts, new InMemoryUnitOfWork(posts), new FakeClock());
  });

  const create = (overrides: object = {}) =>
    handler.execute({ authorId: 'author-id', content: { ...content, ...overrides } });

  it('stores a trimmed post with its build in the order given', async () => {
    const result = await create({
      title: '  Mid lane ',
      body: '\n Roam. ',
      build: { championId: 'Ahri', itemIds: [3, 1, 2] },
    });

    expect(result).toEqual({ id: expect.any(String) as string });
    expect([...posts.posts.values()]).toEqual([
      expect.objectContaining({
        authorId: 'author-id',
        title: 'Mid lane',
        body: 'Roam.',
        build: { championId: 'Ahri', itemIds: [3, 1, 2] },
        createdAt: new Date('2026-02-01T00:00:00.000Z'),
        updatedAt: new Date('2026-02-01T00:00:00.000Z'),
      }),
    ]);
  });

  it.each([
    ['title', 'abc'],
    ['title', '😀'.repeat(120)],
    ['body', 'a'],
    ['body', 'a'.repeat(3000)],
  ])('accepts a %s at its limit', async (field, value) => {
    await expect(create({ [field]: value })).resolves.toHaveProperty('id');
  });

  it.each([
    [{ title: ' ab ' }, InvalidPostTitleError],
    [{ title: 'a'.repeat(121) }, InvalidPostTitleError],
    [{ title: 'abc\u0000' }, InvalidPostTitleError],
    [{ body: '   ' }, InvalidPostBodyError],
    [{ body: 'a'.repeat(3001) }, InvalidPostBodyError],
    [{ body: 'a\u0000b' }, InvalidPostBodyError],
    [{ build: { championId: 'Ahri', itemIds: [] } }, InvalidBuildError],
    [{ build: { championId: 'Ahri', itemIds: [1, 2, 3, 4, 5, 6, 7] } }, InvalidBuildError],
    [{ build: { championId: 'Ahri', itemIds: [1, 1] } }, InvalidBuildError],
    [{ build: { championId: 'Ah\u0000ri', itemIds: [1] } }, UnknownChampionError],
    [{ build: { championId: 'Teemo', itemIds: [1] } }, UnknownChampionError],
    [{ build: { championId: 'Ahri', itemIds: [0] } }, UnknownItemError],
    [{ build: { championId: 'Ahri', itemIds: [2_147_483_648] } }, UnknownItemError],
    [{ build: { championId: 'Ahri', itemIds: [10] } }, UnknownItemError],
  ])('rejects %j and stores nothing', async (overrides, error) => {
    await expect(create(overrides)).rejects.toThrow(error);
    expect(posts.posts.size).toBe(0);
  });
});
