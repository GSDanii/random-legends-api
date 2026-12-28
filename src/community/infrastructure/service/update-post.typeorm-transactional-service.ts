import type { DataSource } from 'typeorm';
import type { Post } from '#community/domain/entity/post.entity';
import { UpdatePostTransactionalService } from '#community/domain/service/update-post.transactional-service';
import { insertPostItems } from './insert-post-items.service';

export class UpdatePostTypeOrmTransactionalService extends UpdatePostTransactionalService {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  execute(post: Post): Promise<boolean> {
    const { id, title, body, build, updatedAt } = post;
    return this.dataSource.transaction(async (manager) => {
      // First, so the post is locked before its items: two edits cannot mix theirs.
      const [, affected] = await manager.query<[unknown[], number]>(
        `UPDATE posts SET title = $2, body = $3, champion_id = $4, updated_at = $5 WHERE id = $1`,
        [id, title, body, build?.championId ?? null, updatedAt],
      );
      if (affected === 0) return false;
      await manager.query(`DELETE FROM post_items WHERE post_id = $1`, [id]);
      await insertPostItems(manager, post);
      return true;
    });
  }
}
