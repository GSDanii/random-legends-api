import { InvalidCommentBodyException } from '#shared/domain/exception/community/invalid-comment-body.exception';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { commenter, POST_ID } from '#test/entity-factory';
import { CommentMockRepository } from '#test/mocks/community/comment.mock-repository';
import { PostMockRepository } from '#test/mocks/community/post.mock-repository';
import { CreateCommentCommand } from './create-comment.command';
import { CreateCommentHandler } from './create-comment.handler';

const NOW = new Date('2026-02-01T00:00:00.000Z');

describe('CreateCommentHandler', () => {
  let comments: CommentMockRepository;
  let posts: PostMockRepository;
  let handler: CreateCommentHandler;

  const comment = (body: string, postId = POST_ID) =>
    handler.handle(new CreateCommentCommand(postId, commenter.userId, body));

  beforeAll(() => jest.useFakeTimers({ now: NOW }));
  afterAll(() => jest.useRealTimers());

  beforeEach(() => {
    comments = new CommentMockRepository();
    posts = new PostMockRepository();
    posts.existsById.mockResolvedValue(true);
    handler = new CreateCommentHandler(comments, posts);
  });

  it('stores the trimmed comment of its author', async () => {
    const { id } = await comment('  Nice.\n');

    expect(posts.existsById).toHaveBeenCalledWith(POST_ID);
    expect(comments.save).toHaveBeenCalledWith({
      id,
      postId: POST_ID,
      authorId: commenter.userId,
      body: 'Nice.',
      createdAt: NOW,
    });
  });

  it.each(['a', 'a'.repeat(1000), '\u{1F600}'.repeat(1000)])(
    'accepts a text at the limits',
    async (body) => {
      await expect(comment(body)).resolves.toBeDefined();
    },
  );

  it.each(['', '   ', 'a'.repeat(1001), 'a\u0000'])('rejects the text %j', async (body) => {
    await expect(comment(body)).rejects.toThrow(InvalidCommentBodyException);
    expect(comments.save).not.toHaveBeenCalled();
  });

  it('does not look up what cannot be a post', async () => {
    await expect(comment('Nice', 'not-a-uuid')).rejects.toThrow(PostNotFoundException);
    expect(posts.existsById).not.toHaveBeenCalled();
    expect(comments.save).not.toHaveBeenCalled();
  });

  it('finds no post that does not exist', async () => {
    posts.existsById.mockResolvedValue(false);

    await expect(comment('Nice')).rejects.toThrow(PostNotFoundException);
    expect(comments.save).not.toHaveBeenCalled();
  });
});
