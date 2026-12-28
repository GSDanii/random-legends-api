import { CommentNotFoundError, NotCommentAuthorError } from '#/modules/community/domain/errors';
import {
  admin,
  author,
  COMMENT_ID,
  commenter,
  inline,
  InMemoryComments,
  storedComment,
  stranger,
} from '#/modules/community/testing/fakes';
import { DeleteCommentHandler } from './delete-comment.handler';

describe('DeleteCommentHandler', () => {
  let comments: InMemoryComments;
  let handler: DeleteCommentHandler;

  beforeEach(() => {
    comments = new InMemoryComments();
    comments.comments.set(COMMENT_ID, storedComment());
    handler = new DeleteCommentHandler(comments, inline);
  });

  it.each([
    ['its author', commenter],
    ['an administrator', admin],
  ])('lets %s delete it', async (_who, actor) => {
    await handler.execute({ id: COMMENT_ID, actor });

    expect(comments.comments.size).toBe(0);
  });

  it.each([
    // `author` wrote the post the comment is on, which gives no right over the comment.
    ['the author of the post', author],
    ['another user', stranger],
  ])('does not let %s delete it', async (_who, actor) => {
    await expect(handler.execute({ id: COMMENT_ID, actor })).rejects.toThrow(NotCommentAuthorError);
    expect(comments.comments.size).toBe(1);
  });

  it.each(['not-a-uuid', '11111111-1111-4111-8111-111111111111'])(
    'finds no comment %s',
    async (id) => {
      await expect(handler.execute({ id, actor: admin })).rejects.toThrow(CommentNotFoundError);
    },
  );
});
