import { PostNotFoundError } from '#/modules/community/domain/errors';
import {
  FakeAuthors,
  FakeCatalog,
  FakePostFinder,
  POST_ID,
  storedPost,
} from '#/modules/community/testing/fakes';
import { GetPostHandler } from './get-post.handler';

describe('GetPostHandler', () => {
  let posts: FakePostFinder;
  let handler: GetPostHandler;

  beforeEach(() => {
    posts = new FakePostFinder();
    handler = new GetPostHandler(posts, new FakeAuthors(), new FakeCatalog());
  });

  it('adds the author and the build, keeping the order of the items', async () => {
    const build = { championId: 'Ahri', itemIds: [2, 1] };
    posts.records = [{ ...storedPost({ build }), commentCount: 4 }];

    const result = await handler.execute({ id: POST_ID });

    expect(result).toMatchObject({
      author: { id: 'author-id', username: 'alice' },
      build: { champion: { name: 'Name Ahri' }, items: [{ id: 2 }, { id: 1 }] },
      commentCount: 4,
    });
  });

  it.each(['not-a-uuid', POST_ID])('finds no post %s', async (id) => {
    await expect(handler.execute({ id })).rejects.toThrow(PostNotFoundError);
  });

  it('fails rather than making up a missing author', async () => {
    posts.records = [{ ...storedPost({ authorId: 'gone' }), commentCount: 0 }];

    await expect(handler.execute({ id: POST_ID })).rejects.toThrow('missing');
  });
});
