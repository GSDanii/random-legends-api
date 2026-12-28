import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { Post } from '#community/domain/entity/post.entity';
import { PostBuildChecker } from '#community/domain/service/post-build-checker.service';
import { PostGetter } from '#community/domain/service/post-getter.service';
import { InvalidPostTitleException } from '#shared/domain/exception/community/invalid-post-title.exception';
import { NotPostAuthorException } from '#shared/domain/exception/community/not-post-author.exception';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { UnknownChampionException } from '#shared/domain/exception/community/unknown-champion.exception';
import { UnknownItemException } from '#shared/domain/exception/community/unknown-item.exception';
import {
  admin,
  author,
  getCatalogEntries,
  getAPost,
  POST_ID,
  stranger,
} from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { PostMockRepository } from '#test/mocks/community/post.mock-repository';
import { UpdatePostMockTransactionalService } from '#test/mocks/community/update-post.mock-transactional-service';
import { UpdatePostCommand } from './update-post.command';
import { UpdatePostHandler } from './update-post.handler';

const now = new Date('2026-02-01T00:00:00.000Z');
const content = {
  title: 'Mid lane',
  body: 'Farm and roam.',
};
const original = getAPost({
  build: {
    championId: 'Ahri',
    itemIds: [1],
  },
});

describe('UpdatePostHandler', () => {
  let posts: PostMockRepository;
  let updatePost: UpdatePostMockTransactionalService;
  let handler: UpdatePostHandler;

  beforeAll(() => jest.useFakeTimers({ now }));
  afterAll(() => jest.useRealTimers());

  beforeEach(() => {
    posts = new PostMockRepository();
    posts.get.mockResolvedValue(original);
    const catalog = new CatalogMockRepository();
    catalog.getChampionsAndItems.mockResolvedValue(getCatalogEntries(['Ahri'], [1]));
    updatePost = new UpdatePostMockTransactionalService();
    updatePost.execute.mockResolvedValue(true);
    handler = new UpdatePostHandler(
      new PostGetter(posts),
      new PostBuildChecker(new CatalogGetter(catalog)),
      updatePost,
    );
  });

  it('replaces the whole content for the author, dropping a build left out', async () => {
    await handler.handle(new UpdatePostCommand(POST_ID, author, content));

    expect(posts.get).toHaveBeenCalledWith(POST_ID);
    expect(updatePost.execute).toHaveBeenCalledWith(
      Post.rehydrate({
        ...original,
        ...content,
        build: null,
        updatedAt: now,
      }),
    );
  });

  it.each([
    ['another user', stranger],
    ['an administrator', admin],
  ])('forbids %s', async (_who, actor) => {
    const edit = handler.handle(new UpdatePostCommand(POST_ID, actor, content));

    await expect(edit).rejects.toThrow(NotPostAuthorException);
    expect(updatePost.execute).not.toHaveBeenCalled();
  });

  it('does not find what cannot be a post, whatever is sent to it', async () => {
    const edit = handler.handle(
      new UpdatePostCommand('not-a-uuid', author, { ...content, title: 'a' }),
    );

    await expect(edit).rejects.toThrow(PostNotFoundException);
    expect(posts.get).not.toHaveBeenCalled();
  });

  it('finds no post that does not exist', async () => {
    posts.get.mockResolvedValue(null);

    const edit = handler.handle(new UpdatePostCommand(POST_ID, author, content));

    await expect(edit).rejects.toThrow(PostNotFoundException);
    expect(updatePost.execute).not.toHaveBeenCalled();
  });

  it.each([
    [{ ...content, title: 'a' }, InvalidPostTitleException],
    [
      {
        ...content,
        build: {
          championId: 'Ahri',
          itemIds: [10],
        },
      },
      UnknownItemException,
    ],
    [
      {
        ...content,
        build: {
          championId: 'Teemo',
          itemIds: [1],
        },
      },
      UnknownChampionException,
    ],
  ])('keeps the post when rejecting %j', async (next, error) => {
    const edit = handler.handle(new UpdatePostCommand(POST_ID, author, next));

    await expect(edit).rejects.toThrow(error);
    expect(updatePost.execute).not.toHaveBeenCalled();
  });

  it('finds no post that someone else deletes first', async () => {
    updatePost.execute.mockResolvedValue(false);

    await expect(handler.handle(new UpdatePostCommand(POST_ID, author, content))).rejects.toThrow(
      PostNotFoundException,
    );
  });
});
