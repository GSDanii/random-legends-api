import type { CommentRepository } from '#community/domain/repository/comment.repository';
import type { PostRepository } from '#community/domain/repository/post.repository';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import { type CursorPage, toCursorPage } from '#shared/domain/criteria/cursor-page';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { getOrFail } from '#shared/domain/lib/get-or-fail';
import { isUuid } from '#shared/domain/lib/is-uuid';
import type { UserGetter } from '#user/domain/service/user-getter.service';
import type { SearchCommentsQuery } from './search-comments.query';

export interface CommentView {
  readonly id: string;
  readonly author: { readonly id: string; readonly username: string };
  readonly body: string;
  readonly createdAt: Date;
}

export class SearchCommentsHandler implements QueryHandler<
  SearchCommentsQuery,
  CursorPage<CommentView>
> {
  constructor(
    private readonly comments: CommentRepository,
    private readonly posts: PostRepository,
    private readonly users: UserGetter,
  ) {}

  async handle({ postId, limit, after }: SearchCommentsQuery): Promise<CursorPage<CommentView>> {
    if (!isUuid(postId)) throw new PostNotFoundException();
    const [exists, rows] = await Promise.all([
      this.posts.existsById(postId),
      this.comments.matching({ postId, after, limit: limit + 1 }),
    ]);
    if (!exists) throw new PostNotFoundException();

    const { items, next } = toCursorPage(rows, limit);
    const usernames = await this.users.getUsernames([
      ...new Set(items.map(({ authorId }) => authorId)),
    ]);
    return {
      items: items.map(({ id, authorId, body, createdAt }) => ({
        id,
        author: {
          id: authorId,
          username: getOrFail(usernames, authorId),
        },
        body,
        createdAt,
      })),
      next,
    };
  }
}
