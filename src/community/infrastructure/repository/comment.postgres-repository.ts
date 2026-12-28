import type { DataSource } from 'typeorm';
import { Comment } from '#community/domain/entity/comment.entity';
import type {
  CommentCriteria,
  CommentRecord,
  CommentRepository,
} from '#community/domain/repository/comment.repository';

export class CommentPostgresRepository implements CommentRepository {
  constructor(private readonly dataSource: DataSource) {}

  async matching({ postId, after, limit }: CommentCriteria): Promise<CommentRecord[]> {
    const query = this.comments
      .createQueryBuilder('comment')
      .where('comment.postId = :postId', { postId })
      .orderBy('comment.createdAt')
      .addOrderBy('comment.id')
      .limit(limit);
    if (after) query.andWhere('(comment.createdAt, comment.id) > (:createdAt, :id)', { ...after });
    return await query.getMany();
  }

  async get(id: string): Promise<Comment | null> {
    return await this.comments.findOneBy({ id });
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
