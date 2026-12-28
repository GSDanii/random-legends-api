import { CatalogGetter } from '#champion/domain/service/catalog-getter.service';
import { PostViewBuilder } from '#community/application/post/post-view-builder.service';
import { getCatalogEntries, getAPost } from '#test/entity-factory';
import { CatalogMockRepository } from '#test/mocks/champion/catalog.mock-repository';
import { PostMockRepository } from '#test/mocks/community/post.mock-repository';
import { UserMockRepository } from '#test/mocks/user/user.mock-repository';
import { UserGetter } from '#user/domain/service/user-getter.service';
import { SearchPostsHandler } from './search-posts.handler';
import { SearchPostsQuery } from './search-posts.query';

const records = ['a', 'b', 'c'].map((id) =>
  getAPost({
    id,
    build: {
      championId: 'Ahri',
      itemIds: [1],
    },
  }),
);

describe('SearchPostsHandler', () => {
  let posts: PostMockRepository;
  let users: UserMockRepository;
  let catalog: CatalogMockRepository;
  let handler: SearchPostsHandler;

  beforeEach(() => {
    posts = new PostMockRepository();
    posts.matching.mockResolvedValue(records);
    users = new UserMockRepository();
    users.getUsernames.mockResolvedValue(new Map([['author-id', 'alice']]));
    catalog = new CatalogMockRepository();
    catalog.getChampionsAndItems.mockResolvedValue(getCatalogEntries(['Ahri'], [1]));
    handler = new SearchPostsHandler(
      posts,
      new PostViewBuilder(new UserGetter(users), new CatalogGetter(catalog)),
    );
  });

  it('asks for one row more and points the next page after the last one shown', async () => {
    const page = await handler.handle(new SearchPostsQuery(2, 'Ahri'));

    expect(posts.matching).toHaveBeenCalledWith({
      limit: 3,
      championId: 'Ahri',
    });
    expect(page.items.map(({ id }) => id)).toEqual(['a', 'b']);
    expect(page.next).toEqual({
      createdAt: getAPost().createdAt,
      id: 'b',
    });
  });

  it.each([3, 4])('has no next page when %i rows fit', async (limit) => {
    await expect(handler.handle(new SearchPostsQuery(limit))).resolves.toMatchObject({
      next: null,
    });
  });

  it('asks the other contexts once for the whole page', async () => {
    await handler.handle(new SearchPostsQuery(3));

    expect(users.getUsernames).toHaveBeenCalledTimes(1);
    expect(users.getUsernames).toHaveBeenCalledWith(['author-id']);
    expect(catalog.getChampionsAndItems).toHaveBeenCalledTimes(1);
    expect(catalog.getChampionsAndItems).toHaveBeenCalledWith(['Ahri'], [1]);
  });
});
