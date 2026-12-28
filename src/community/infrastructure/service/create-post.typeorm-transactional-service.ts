import type { DataSource } from 'typeorm';
import type { Post } from '#community/domain/entity/post.entity';
import type { CreatePostTransactionalService } from '#community/domain/service/create-post.transactional-service';
import { postSchema } from '#community/infrastructure/config/schema/post.schema';
import { insertPostItems } from './insert-post-items.service';

export class CreatePostTypeOrmTransactionalService implements CreatePostTransactionalService {
  constructor(private readonly dataSource: DataSource) {}

  async execute(post: Post): Promise<void> {
    const { id, authorId, title, body, build, createdAt, updatedAt } = post;
    return await this.dataSource.transaction(async (manager) => {
      await manager.getRepository(postSchema).insert({
        id,
        authorId,
        title,
        body,
        championId: build?.championId ?? null,
        createdAt,
        updatedAt,
      });
      await insertPostItems(manager, post);
    });
  }
}
