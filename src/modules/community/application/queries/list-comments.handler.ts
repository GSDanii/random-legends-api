import { type CursorPage, cursorPage } from '#/building-blocks/application/cursor-page';
import type { QueryHandler } from '#/building-blocks/application/query-handler';
import { PostNotFoundError } from '#/modules/community/domain/errors';
import { isUuid } from '#/modules/community/domain/identifiers';
import type { AuthorDirectory } from '#/modules/community/application/ports/author-directory';
import type {
  CommentFinder,
  CommentListFilter,
} from '#/modules/community/application/ports/comment.finder';
import { found } from './found';

export interface CommentView {
  readonly id: string;
  readonly author: { readonly id: string; readonly username: string };
  readonly body: string;
  readonly createdAt: Date;
}

export class ListCommentsHandler implements QueryHandler<
  CommentListFilter,
  CursorPage<CommentView>
> {
  constructor(
    private readonly comments: CommentFinder,
    private readonly authors: AuthorDirectory,
  ) {}

  async execute(filter: CommentListFilter): Promise<CursorPage<CommentView>> {
    if (!isUuid(filter.postId)) throw new PostNotFoundError();
    const [exists, rows] = await Promise.all([
      this.comments.postExists(filter.postId),
      this.comments.list({ ...filter, limit: filter.limit + 1 }),
    ]);
    if (!exists) throw new PostNotFoundError();

    const { items, next } = cursorPage(rows, filter.limit);
    const usernames = await this.authors.usernames([
      ...new Set(items.map(({ authorId }) => authorId)),
    ]);
    return {
      items: items.map(({ id, authorId, body, createdAt }) => ({
        id,
        author: { id: authorId, username: found(usernames, authorId) },
        body,
        createdAt,
      })),
      next,
    };
  }
}
