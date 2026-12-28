import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { PostBuildChecker } from '#community/domain/service/post-build-checker.service';
import { InvalidBuildException } from '#shared/domain/exception/community/invalid-build.exception';
import { InvalidPostBodyException } from '#shared/domain/exception/community/invalid-post-body.exception';
import { InvalidPostTitleException } from '#shared/domain/exception/community/invalid-post-title.exception';
import { UnknownChampionException } from '#shared/domain/exception/community/unknown-champion.exception';
import { UnknownItemException } from '#shared/domain/exception/community/unknown-item.exception';
import { getCatalogEntries } from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { CreatePostMockTransactionalService } from '#test/mocks/community/create-post.mock-transactional-service';
import { CreatePostCommand } from './create-post.command';
import { CreatePostHandler } from './create-post.handler';

const now = new Date('2026-02-01T00:00:00.000Z');
const content = {
  title: 'Mid lane',
  body: 'Farm and roam.',
};

describe('CreatePostHandler', () => {
  let createPost: CreatePostMockTransactionalService;
  let handler: CreatePostHandler;

  const create = (overrides: object = {}) =>
    handler.handle(new CreatePostCommand('author-id', { ...content, ...overrides }));

  beforeAll(() => jest.useFakeTimers({ now }));
  afterAll(() => jest.useRealTimers());

  beforeEach(() => {
    const catalog = new CatalogMockRepository();
    catalog.getChampionsAndItems.mockResolvedValue(getCatalogEntries(['Ahri'], [1, 2, 3]));
    createPost = new CreatePostMockTransactionalService();
    handler = new CreatePostHandler(new PostBuildChecker(new CatalogGetter(catalog)), createPost);
  });

  it('stores a trimmed post with its build in the order given', async () => {
    const result = await create({
      title: '  Mid lane ',
      body: '\n Roam. ',
      build: {
        championId: 'Ahri',
        itemIds: [3, 1, 2],
      },
    });

    expect(createPost.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        id: result.id,
        authorId: 'author-id',
        title: 'Mid lane',
        body: 'Roam.',
        build: {
          championId: 'Ahri',
          itemIds: [3, 1, 2],
        },
        createdAt: now,
        updatedAt: now,
      }),
    );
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
    [{ title: ' ab ' }, InvalidPostTitleException],
    [{ title: 'a'.repeat(121) }, InvalidPostTitleException],
    [{ title: 'abc\u0000' }, InvalidPostTitleException],
    [{ body: '   ' }, InvalidPostBodyException],
    [{ body: 'a'.repeat(3001) }, InvalidPostBodyException],
    [{ body: 'a\u0000b' }, InvalidPostBodyException],
    [
      {
        build: {
          championId: 'Ahri',
          itemIds: [],
        },
      },
      InvalidBuildException,
    ],
    [
      {
        build: {
          championId: 'Ahri',
          itemIds: [1, 2, 3, 4, 5, 6, 7],
        },
      },
      InvalidBuildException,
    ],
    [
      {
        build: {
          championId: 'Ahri',
          itemIds: [1, 1],
        },
      },
      InvalidBuildException,
    ],
    [
      {
        build: {
          championId: 'Ah\u0000ri',
          itemIds: [1],
        },
      },
      UnknownChampionException,
    ],
    [
      {
        build: {
          championId: 'Teemo',
          itemIds: [1],
        },
      },
      UnknownChampionException,
    ],
    [
      {
        build: {
          championId: 'Ahri',
          itemIds: [0],
        },
      },
      UnknownItemException,
    ],
    [
      {
        build: {
          championId: 'Ahri',
          itemIds: [2_147_483_648],
        },
      },
      UnknownItemException,
    ],
    [
      {
        build: {
          championId: 'Ahri',
          itemIds: [10],
        },
      },
      UnknownItemException,
    ],
  ])('rejects %j and stores nothing', async (overrides, error) => {
    await expect(create(overrides)).rejects.toThrow(error);
    expect(createPost.execute).not.toHaveBeenCalled();
  });
});
