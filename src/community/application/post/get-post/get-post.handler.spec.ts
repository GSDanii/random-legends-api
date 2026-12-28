import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { PostViewBuilder } from '#community/application/post/post-view-builder.service';
import { PostGetter } from '#community/domain/service/post-getter.service';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { getCatalogEntries, getAPost, POST_ID } from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { PostMockRepository } from '#test/mocks/community/post.mock-repository';
import { UserMockRepository } from '#test/mocks/user/user.mock-repository';
import { UserGetter } from '#user/domain/service/user-getter.service';
import { GetPostHandler } from './get-post.handler';
import { GetPostQuery } from './get-post.query';

describe('GetPostHandler', () => {
  let posts: PostMockRepository;
  let users: UserMockRepository;
  let handler: GetPostHandler;

  beforeEach(() => {
    posts = new PostMockRepository();
    posts.get.mockResolvedValue(getAPost());
    users = new UserMockRepository();
    users.getUsernames.mockResolvedValue(new Map([['author-id', 'alice']]));
    const catalog = new CatalogMockRepository();
    catalog.getChampionsAndItems.mockResolvedValue(getCatalogEntries(['Ahri'], [1, 2]));
    handler = new GetPostHandler(
      new PostGetter(posts),
      new PostViewBuilder(new UserGetter(users), new CatalogGetter(catalog)),
    );
  });

  it('adds the author and the build, keeping the order of the items', async () => {
    const build = {
      championId: 'Ahri',
      itemIds: [2, 1],
    };
    posts.get.mockResolvedValue(getAPost({ build, commentCount: 4 }));

    const result = await handler.handle(new GetPostQuery(POST_ID));

    expect(posts.get).toHaveBeenCalledWith(POST_ID);
    expect(result).toMatchObject({
      author: {
        id: 'author-id',
        username: 'alice',
      },
      build: {
        champion: { name: 'Name Ahri' },
        items: [{ id: 2 }, { id: 1 }],
      },
      commentCount: 4,
    });
  });

  it('does not look up what cannot be a post', async () => {
    await expect(handler.handle(new GetPostQuery('not-a-uuid'))).rejects.toThrow(
      PostNotFoundException,
    );
    expect(posts.get).not.toHaveBeenCalled();
  });

  it('finds no post that does not exist', async () => {
    posts.get.mockResolvedValue(null);

    await expect(handler.handle(new GetPostQuery(POST_ID))).rejects.toThrow(PostNotFoundException);
  });

  it('fails rather than making up a missing author', async () => {
    users.getUsernames.mockResolvedValue(new Map());

    await expect(handler.handle(new GetPostQuery(POST_ID))).rejects.toThrow('missing');
  });
});
