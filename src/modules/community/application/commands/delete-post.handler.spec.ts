import { NotPostAuthorError, PostNotFoundError } from '#/modules/community/domain/errors';
import {
  admin,
  author,
  InMemoryPosts,
  InMemoryUnitOfWork,
  POST_ID,
  storedPost,
  stranger,
} from '#/modules/community/testing/fakes';
import { DeletePostHandler } from './delete-post.handler';

describe('DeletePostHandler', () => {
  let posts: InMemoryPosts;
  let handler: DeletePostHandler;

  beforeEach(() => {
    posts = new InMemoryPosts();
    posts.posts.set(POST_ID, storedPost());
    handler = new DeletePostHandler(posts, new InMemoryUnitOfWork(posts));
  });

  it.each([
    ['the author', author],
    ['an administrator', admin],
  ])('deletes for %s', async (_who, actor) => {
    await handler.execute({ id: POST_ID, actor });

    expect(posts.posts.size).toBe(0);
  });

  it('forbids another user', async () => {
    const removal = handler.execute({ id: POST_ID, actor: stranger });

    await expect(removal).rejects.toThrow(NotPostAuthorError);
    expect(posts.posts.size).toBe(1);
  });

  it.each(['not-a-uuid', '11111111-1111-4111-8111-111111111111'])(
    'finds no post %s',
    async (id) => {
      await expect(handler.execute({ id, actor: admin })).rejects.toThrow(PostNotFoundError);
    },
  );
});
