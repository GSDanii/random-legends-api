import type { DataSource } from 'typeorm';
import type { Post } from '#community/domain/entity/post.entity';
import type { UpdatePostTransactionalService } from '#community/domain/service/update-post.transactional-service';
import { postItemSchema } from '#community/infrastructure/config/schema/post-item.schema';
import { postSchema } from '#community/infrastructure/config/schema/post.schema';
import { insertPostItems } from './insert-post-items.service';

export class UpdatePostTypeOrmTransactionalService implements UpdatePostTransactionalService {
  constructor(private readonly dataSource: DataSource) {}

  async execute(post: Post): Promise<boolean> {
    const { id, title, body, build, updatedAt } = post;
    return await this.dataSource.transaction(async (manager) => {
      // First, so the post is locked before its items: two edits cannot mix theirs.
      const { affected } = await manager
        .getRepository(postSchema)
        .update({ id }, { title, body, championId: build?.championId ?? null, updatedAt });
      if (affected === 0) return false;
      await manager.getRepository(postItemSchema).delete({ postId: id });
      await insertPostItems(manager, post);
      return true;
    });
  }
}
