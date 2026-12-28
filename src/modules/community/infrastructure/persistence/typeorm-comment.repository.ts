import { type AppError, UnauthenticatedError } from '#/building-blocks/domain/app-error';
import { translateViolation } from '#/building-blocks/infrastructure/postgres-errors';
import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type { CommentRepository } from '#/modules/community/application/ports/comment.repository';
import { Comment, type CommentState } from '#/modules/community/domain/comment';
import { PostNotFoundError } from '#/modules/community/domain/errors';
import { COMMENT_COLUMNS } from './comment-columns';

const ERROR_BY_CONSTRAINT = new Map<string, new () => AppError>([
  ['comments_post_id_fkey', PostNotFoundError],
  // The token is still valid, but its user is gone.
  ['comments_author_id_fkey', UnauthenticatedError],
]);

export class TypeOrmCommentRepository implements CommentRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  async add(comment: Comment): Promise<void> {
    const { id, postId, authorId, body, createdAt } = comment.toState();
    try {
      await this.unitOfWork.manager.query(
        `INSERT INTO comments (id, post_id, author_id, body, created_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, postId, authorId, body, createdAt],
      );
    } catch (error) {
      throw translateViolation(error, ERROR_BY_CONSTRAINT);
    }
  }

  async lock(id: string): Promise<Comment | undefined> {
    const [row] = await this.unitOfWork.manager.query<CommentState[]>(
      `SELECT ${COMMENT_COLUMNS} FROM comments WHERE id = $1 FOR UPDATE`,
      [id],
    );
    return row && Comment.rehydrate(row);
  }

  async remove(id: string): Promise<void> {
    await this.unitOfWork.manager.query(`DELETE FROM comments WHERE id = $1`, [id]);
  }
}
