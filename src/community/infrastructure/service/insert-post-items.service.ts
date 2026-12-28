import type { EntityManager } from 'typeorm';
import type { Post } from '#community/domain/entity/post.entity';
import { postItemSchema } from '#community/infrastructure/config/schema/post-item.schema';

export async function insertPostItems(manager: EntityManager, { id, build }: Post): Promise<void> {
  if (!build) return;
  await manager.getRepository(postItemSchema).insert(
    build.itemIds.map((itemId, index) => ({
      postId: id,
      position: index + 1,
      itemId,
    })),
  );
}
