import {
  InvalidPostTitleError,
  NotPostAuthorError,
  PostNotFoundError,
  UnknownItemError,
} from '#/modules/community/domain/errors';
import {
  admin,
  author,
  content,
  FakeClock,
  InMemoryPosts,
  InMemoryUnitOfWork,
  POST_ID,
  storedPost,
  stranger,
} from '#/modules/community/testing/fakes';
import { UpdatePostHandler } from './update-post.handler';

describe('UpdatePostHandler', () => {
  const original = storedPost({ build: { championId: 'Ahri', itemIds: [1] } });
  let posts: InMemoryPosts;
  let handler: UpdatePostHandler;

  beforeEach(() => {
    posts = new InMemoryPosts();
    posts.posts.set(POST_ID, original);
    handler = new UpdatePostHandler(posts, new InMemoryUnitOfWork(posts), new FakeClock());
  });

  it('replaces the whole content for the author, dropping a build left out', async () => {
    await handler.execute({ id: POST_ID, actor: author, content });

    expect(posts.posts.get(POST_ID)).toEqual({
      ...original,
      ...content,
      build: null,
      updatedAt: new Date('2026-02-01T00:00:00.000Z'),
    });
  });

  it.each([
    ['another user', stranger],
    ['an administrator', admin],
  ])('forbids %s', async (_who, actor) => {
    const edit = handler.execute({ id: POST_ID, actor, content });

    await expect(edit).rejects.toThrow(NotPostAuthorError);
    expect(posts.posts.get(POST_ID)).toEqual(original);
  });

  it.each(['not-a-uuid', '11111111-1111-4111-8111-111111111111'])(
    'finds no post %s',
    async (id) => {
      const edit = handler.execute({ id, actor: author, content });

      await expect(edit).rejects.toThrow(PostNotFoundError);
    },
  );

  it.each([
    [{ ...content, title: 'a' }, InvalidPostTitleError],
    [{ ...content, build: { championId: 'Ahri', itemIds: [10] } }, UnknownItemError],
  ])('keeps the post when rejecting %j', async (next, error) => {
    const edit = handler.execute({ id: POST_ID, actor: author, content: next });

    await expect(edit).rejects.toThrow(error);
    expect(posts.posts.get(POST_ID)).toEqual(original);
  });
});
