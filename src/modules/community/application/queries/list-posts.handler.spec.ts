import {
  FakeAuthors,
  FakeCatalog,
  FakePostFinder,
  storedPost,
} from '#/modules/community/testing/fakes';
import { ListPostsHandler } from './list-posts.handler';

describe('ListPostsHandler', () => {
  const records = ['a', 'b', 'c'].map((id) => ({
    ...storedPost({ id, build: { championId: 'Ahri', itemIds: [1] } }),
    commentCount: 0,
  }));
  let posts: FakePostFinder;
  let authors: FakeAuthors;
  let catalog: FakeCatalog;
  let handler: ListPostsHandler;

  beforeEach(() => {
    posts = new FakePostFinder();
    posts.records = records;
    authors = new FakeAuthors();
    catalog = new FakeCatalog();
    handler = new ListPostsHandler(posts, authors, catalog);
  });

  it('asks for one row more and points the next page after the last one shown', async () => {
    const page = await handler.execute({ limit: 2, championId: 'Ahri' });

    expect(posts.filters).toEqual([{ limit: 3, championId: 'Ahri' }]);
    expect(page.items.map(({ id }) => id)).toEqual(['a', 'b']);
    expect(page.next).toEqual({ createdAt: storedPost().createdAt, id: 'b' });
  });

  it.each([3, 4])('has no next page when %i rows fit', async (limit) => {
    await expect(handler.execute({ limit })).resolves.toMatchObject({ next: null });
  });

  it('asks the other contexts once for the whole page', async () => {
    await handler.execute({ limit: 3 });

    expect(authors.asked).toEqual([['author-id']]);
    expect(catalog.asked).toEqual([[['Ahri'], [1]]]);
  });
});
