import type { DataSource } from 'typeorm';
import type { Post } from '#community/domain/entity/post.entity';
import { CreatePostTransactionalService } from '#community/domain/service/create-post.transactional-service';
import { insertPostItems } from './insert-post-items.service';

export class CreatePostTypeOrmTransactionalService extends CreatePostTransactionalService {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  execute(post: Post): Promise<void> {
    const { id, authorId, title, body, build, createdAt, updatedAt } = post;
    return this.dataSource.transaction(async (manager) => {
      await manager.query(
        `INSERT INTO posts (id, author_id, title, body, champion_id, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, authorId, title, body, build?.championId ?? null, createdAt, updatedAt],
      );
      await insertPostItems(manager, post);
    });
  }
}
