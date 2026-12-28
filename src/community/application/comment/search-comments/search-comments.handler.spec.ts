import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { getAComment, POST_ID } from '#test/entity-factory';
import { CommentMockRepository } from '#test/mocks/community/comment.mock-repository';
import { PostMockRepository } from '#test/mocks/community/post.mock-repository';
import { UserMockRepository } from '#test/mocks/user/user.mock-repository';
import { UserGetter } from '#user/domain/service/user-getter.service';
import { SearchCommentsHandler } from './search-comments.handler';
import { SearchCommentsQuery } from './search-comments.query';

const rows = ['a', 'b', 'c'].map((id) => getAComment(id));
const { createdAt } = getAComment();

describe('SearchCommentsHandler', () => {
  let comments: CommentMockRepository;
  let posts: PostMockRepository;
  let users: UserMockRepository;
  let handler: SearchCommentsHandler;

  beforeEach(() => {
    comments = new CommentMockRepository();
    comments.matching.mockResolvedValue(rows);
    posts = new PostMockRepository();
    posts.existsById.mockResolvedValue(true);
    users = new UserMockRepository();
    users.getUsernames.mockResolvedValue(new Map([['commenter-id', 'alice']]));
    handler = new SearchCommentsHandler(comments, posts, new UserGetter(users));
  });

  it('asks for one row more and points the next page after the last one shown', async () => {
    const page = await handler.handle(new SearchCommentsQuery(POST_ID, 2));

    expect(comments.matching).toHaveBeenCalledWith({
      postId: POST_ID,
      limit: 3,
    });
    expect(page.items.map(({ id }) => id)).toEqual(['a', 'b']);
    expect(page.items[0]).toEqual({
      id: 'a',
      author: {
        id: 'commenter-id',
        username: 'alice',
      },
      body: 'Nice',
      createdAt,
    });
    expect(page.next).toEqual({ createdAt, id: 'b' });
  });

  it('asks for the authors once for the whole page', async () => {
    await expect(handler.handle(new SearchCommentsQuery(POST_ID, 3))).resolves.toMatchObject({
      next: null,
    });

    expect(users.getUsernames).toHaveBeenCalledTimes(1);
    expect(users.getUsernames).toHaveBeenCalledWith(['commenter-id']);
  });

  it('does not look up what cannot be a post', async () => {
    await expect(handler.handle(new SearchCommentsQuery('not-a-uuid', 3))).rejects.toThrow(
      PostNotFoundException,
    );
    expect(posts.existsById).not.toHaveBeenCalled();
    expect(comments.matching).not.toHaveBeenCalled();
  });

  it('finds no post that does not exist', async () => {
    posts.existsById.mockResolvedValue(false);

    await expect(handler.handle(new SearchCommentsQuery(POST_ID, 3))).rejects.toThrow(
      PostNotFoundException,
    );
    expect(users.getUsernames).not.toHaveBeenCalled();
  });
});
