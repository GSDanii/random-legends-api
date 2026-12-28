import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type {
  CommentFinder,
  CommentListFilter,
} from '#/modules/community/application/ports/comment.finder';
import type { CommentState } from '#/modules/community/domain/comment';
import { COMMENT_COLUMNS } from './comment-columns';

export class TypeOrmCommentFinder implements CommentFinder {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async postExists(postId: string): Promise<boolean> {
    const rows = await this.unitOfWork.manager.query<unknown[]>(
      `SELECT 1 FROM posts WHERE id = $1`,
      [postId],
    );
    return rows.length > 0;
  }

  list({ postId, after, limit }: CommentListFilter): Promise<CommentState[]> {
    const parameters: unknown[] = [postId];
    // Compared as a pair, which the index on the post and both columns can seek.
    const newer = after
      ? `AND (created_at, id) > ($${parameters.push(after.createdAt)}, $${parameters.push(after.id)})`
      : '';
    return this.unitOfWork.manager.query<CommentState[]>(
      `SELECT ${COMMENT_COLUMNS} FROM comments WHERE post_id = $1 ${newer}
       ORDER BY created_at, id LIMIT $${parameters.push(limit)}`,
      parameters,
    );
  }
}
