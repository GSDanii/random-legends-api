import type { EntityManager } from 'typeorm';
import type { Post } from '#community/domain/entity/post.entity';

/** Numbered in the order the author chose. */
export async function insertPostItems(manager: EntityManager, { id, build }: Post): Promise<void> {
  if (!build) return;
  await manager.query(
    `INSERT INTO post_items (post_id, position, item_id)
     SELECT $1, position, item_id
     FROM unnest($2::int[]) WITH ORDINALITY AS items (item_id, position)`,
    [id, build.itemIds],
  );
}
