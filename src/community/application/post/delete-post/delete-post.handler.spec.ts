import { PostGetter } from '#community/domain/service/post-getter.service';
import { NotPostAuthorException } from '#shared/domain/exception/community/not-post-author.exception';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { admin, author, getAPost, POST_ID, stranger } from '#test/entity-factory';
import { PostMockRepository } from '#test/mocks/community/post.mock-repository';
import { DeletePostCommand } from './delete-post.command';
import { DeletePostHandler } from './delete-post.handler';

describe('DeletePostHandler', () => {
  let posts: PostMockRepository;
  let handler: DeletePostHandler;

  beforeEach(() => {
    posts = new PostMockRepository();
    posts.get.mockResolvedValue(getAPost());
    posts.delete.mockResolvedValue(true);
    handler = new DeletePostHandler(new PostGetter(posts), posts);
  });

  it.each([
    ['the author', author],
    ['an administrator', admin],
  ])('deletes for %s', async (_who, actor) => {
    await handler.handle(new DeletePostCommand(POST_ID, actor));

    expect(posts.get).toHaveBeenCalledWith(POST_ID);
    expect(posts.delete).toHaveBeenCalledWith(POST_ID);
  });

  it('forbids another user', async () => {
    await expect(handler.handle(new DeletePostCommand(POST_ID, stranger))).rejects.toThrow(
      NotPostAuthorException,
    );
    expect(posts.delete).not.toHaveBeenCalled();
  });

  it('does not look up what cannot be a post', async () => {
    await expect(handler.handle(new DeletePostCommand('not-a-uuid', admin))).rejects.toThrow(
      PostNotFoundException,
    );
    expect(posts.get).not.toHaveBeenCalled();
  });

  it('finds no post that does not exist', async () => {
    posts.get.mockResolvedValue(null);

    await expect(handler.handle(new DeletePostCommand(POST_ID, admin))).rejects.toThrow(
      PostNotFoundException,
    );
    expect(posts.delete).not.toHaveBeenCalled();
  });

  it('finds no post that someone else deletes first', async () => {
    posts.delete.mockResolvedValue(false);

    await expect(handler.handle(new DeletePostCommand(POST_ID, author))).rejects.toThrow(
      PostNotFoundException,
    );
  });
});
