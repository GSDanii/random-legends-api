import type { DataSource } from 'typeorm';
import { Comment } from '#community/domain/entity/comment.entity';
import {
  type CommentCriteria,
  type CommentRecord,
  CommentRepository,
} from '#community/domain/repository/comment.repository';

export class CommentPostgresRepository extends CommentRepository {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  matching({ postId, after, limit }: CommentCriteria): Promise<CommentRecord[]> {
    const parameters: unknown[] = [postId];
    // Compared as a pair, which the index on the post and both columns can seek.
    const newer = after
      ? `AND (created_at, id) > ($${parameters.push(after.createdAt)}, $${parameters.push(after.id)})`
      : '';
    return this.dataSource.manager.query<CommentRecord[]>(
      `SELECT id, post_id AS "postId", author_id AS "authorId", body, created_at AS "createdAt"
       FROM comments WHERE post_id = $1 ${newer}
       ORDER BY created_at, id LIMIT $${parameters.push(limit)}`,
      parameters,
    );
  }

  get(id: string): Promise<Comment | null> {
    return this.comments.findOneBy({ id });
  }

  async save(comment: Comment): Promise<void> {
    await this.comments.insert(comment);
  }

  async delete(id: string): Promise<boolean> {
    const { affected } = await this.comments.delete({ id });
    return affected === 1;
  }

  private get comments() {
    return this.dataSource.getRepository(Comment);
  }
}
