import { CommentGetter } from '#community/domain/service/comment-getter.service';
import { CommentNotFoundException } from '#shared/domain/exception/community/comment-not-found.exception';
import { NotCommentAuthorException } from '#shared/domain/exception/community/not-comment-author.exception';
import { admin, author, COMMENT_ID, commenter, getAComment, stranger } from '#test/entity-factory';
import { CommentMockRepository } from '#test/mocks/community/comment.mock-repository';
import { DeleteCommentCommand } from './delete-comment.command';
import { DeleteCommentHandler } from './delete-comment.handler';

describe('DeleteCommentHandler', () => {
  let comments: CommentMockRepository;
  let handler: DeleteCommentHandler;

  beforeEach(() => {
    comments = new CommentMockRepository();
    comments.get.mockResolvedValue(getAComment());
    comments.delete.mockResolvedValue(true);
    handler = new DeleteCommentHandler(new CommentGetter(comments), comments);
  });

  it.each([
    ['its author', commenter],
    ['an administrator', admin],
  ])('lets %s delete it', async (_who, actor) => {
    await handler.handle(new DeleteCommentCommand(COMMENT_ID, actor));

    expect(comments.get).toHaveBeenCalledWith(COMMENT_ID);
    expect(comments.delete).toHaveBeenCalledWith(COMMENT_ID);
  });

  it.each([
    // `author` wrote the post the comment is on, which gives no right over the comment.
    ['the author of the post', author],
    ['another user', stranger],
  ])('does not let %s delete it', async (_who, actor) => {
    await expect(handler.handle(new DeleteCommentCommand(COMMENT_ID, actor))).rejects.toThrow(
      NotCommentAuthorException,
    );
    expect(comments.delete).not.toHaveBeenCalled();
  });

  it('does not look up what cannot be a comment', async () => {
    await expect(handler.handle(new DeleteCommentCommand('not-a-uuid', admin))).rejects.toThrow(
      CommentNotFoundException,
    );
    expect(comments.get).not.toHaveBeenCalled();
  });

  it('finds no comment that does not exist', async () => {
    comments.get.mockResolvedValue(null);

    await expect(handler.handle(new DeleteCommentCommand(COMMENT_ID, admin))).rejects.toThrow(
      CommentNotFoundException,
    );
    expect(comments.delete).not.toHaveBeenCalled();
  });

  it('finds no comment that someone else deletes first', async () => {
    comments.delete.mockResolvedValue(false);

    await expect(handler.handle(new DeleteCommentCommand(COMMENT_ID, commenter))).rejects.toThrow(
      CommentNotFoundException,
    );
  });
});
