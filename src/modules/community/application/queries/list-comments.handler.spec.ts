import { PostNotFoundError } from '#/modules/community/domain/errors';
import {
  FakeAuthors,
  FakeCommentFinder,
  POST_ID,
  storedComment,
} from '#/modules/community/testing/fakes';
import { ListCommentsHandler } from './list-comments.handler';

describe('ListCommentsHandler', () => {
  let comments: FakeCommentFinder;
  let authors: FakeAuthors;
  let handler: ListCommentsHandler;

  beforeEach(() => {
    comments = new FakeCommentFinder();
    comments.rows = ['a', 'b', 'c'].map((id) => storedComment({ id }));
    authors = new FakeAuthors();
    handler = new ListCommentsHandler(comments, authors);
  });

  it('asks for one row more and points the next page after the last one shown', async () => {
    const page = await handler.execute({ postId: POST_ID, limit: 2 });

    expect(comments.filters).toEqual([{ postId: POST_ID, limit: 3 }]);
    expect(page.items.map(({ id }) => id)).toEqual(['a', 'b']);
    expect(page.items[0]).toEqual({
      id: 'a',
      author: { id: 'commenter-id', username: 'alice' },
      body: 'Nice',
      createdAt: storedComment().createdAt,
    });
    expect(page.next).toEqual({ createdAt: storedComment().createdAt, id: 'b' });
  });

  it('asks for the authors once for the whole page', async () => {
    await expect(handler.execute({ postId: POST_ID, limit: 3 })).resolves.toMatchObject({
      next: null,
    });

    expect(authors.asked).toEqual([['commenter-id']]);
  });

  it.each(['not-a-uuid', '11111111-1111-4111-8111-111111111111'])(
    'finds no post %s',
    async (postId) => {
      await expect(handler.execute({ postId, limit: 3 })).rejects.toThrow(PostNotFoundError);
    },
  );
});
