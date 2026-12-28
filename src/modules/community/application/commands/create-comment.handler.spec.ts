import { InvalidCommentBodyError, PostNotFoundError } from '#/modules/community/domain/errors';
import { commenter, FakeClock, InMemoryComments, POST_ID } from '#/modules/community/testing/fakes';
import { CreateCommentHandler } from './create-comment.handler';

describe('CreateCommentHandler', () => {
  let comments: InMemoryComments;
  let handler: CreateCommentHandler;

  const comment = (body: string, postId = POST_ID) =>
    handler.execute({ postId, authorId: commenter.userId, body });

  beforeEach(() => {
    comments = new InMemoryComments();
    handler = new CreateCommentHandler(comments, new FakeClock());
  });

  it('stores the trimmed comment of its author', async () => {
    const { id } = await comment('  Nice.\n');

    expect(comments.comments.get(id)).toEqual({
      id,
      postId: POST_ID,
      authorId: commenter.userId,
      body: 'Nice.',
      createdAt: new FakeClock().now(),
    });
  });

  it.each(['a', 'a'.repeat(1000), '\u{1F600}'.repeat(1000)])(
    'accepts a text at the limits',
    async (body) => {
      await expect(comment(body)).resolves.toBeDefined();
    },
  );

  it.each(['', '   ', 'a'.repeat(1001), 'a\u0000'])('rejects the text %j', async (body) => {
    await expect(comment(body)).rejects.toThrow(InvalidCommentBodyError);
    expect(comments.comments.size).toBe(0);
  });

  it.each(['not-a-uuid', '11111111-1111-4111-8111-111111111111'])(
    'finds no post %s',
    async (postId) => {
      await expect(comment('Nice', postId)).rejects.toThrow(PostNotFoundError);
    },
  );
});
