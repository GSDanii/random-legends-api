import { type AppError, UnauthenticatedError } from '#/building-blocks/domain/app-error';
import { translateViolation } from '#/building-blocks/infrastructure/postgres-errors';
import type { TypeOrmUnitOfWork } from '#/building-blocks/infrastructure/typeorm-unit-of-work';
import type { PostRepository } from '#/modules/community/application/ports/post.repository';
import { UnknownChampionError, UnknownItemError } from '#/modules/community/domain/errors';
import { Post, type PostState } from '#/modules/community/domain/post';
import { POST_COLUMNS, type PostRow, toState } from './post-row';

const ERROR_BY_CONSTRAINT = new Map<string, new () => AppError>([
  // The token is still valid, but its user is gone.
  ['posts_author_id_fkey', UnauthenticatedError],
  ['posts_champion_id_fkey', UnknownChampionError],
  ['post_items_item_id_fkey', UnknownItemError],
]);

export class TypeOrmPostRepository implements PostRepository {
  constructor(private readonly unitOfWork: TypeOrmUnitOfWork) {}

  add(post: Post): Promise<void> {
    const { id, authorId, title, body, build, createdAt, updatedAt } = post.toState();
    return this.translating(async () => {
      await this.unitOfWork.manager.query(
        `INSERT INTO posts (id, author_id, title, body, champion_id, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [id, authorId, title, body, build?.championId ?? null, createdAt, updatedAt],
      );
      await this.addItems(id, build);
    });
  }

  async lock(id: string): Promise<Post | undefined> {
    const { manager } = this.unitOfWork;
    const locked = await manager.query<unknown[]>(`SELECT 1 FROM posts WHERE id = $1 FOR UPDATE`, [
      id,
    ]);
    if (locked.length === 0) return undefined;
    // Read once the lock is held, so the items are not those of before an edit we waited for.
    const [row] = await manager.query<PostRow[]>(
      `SELECT ${POST_COLUMNS} FROM posts p WHERE p.id = $1`,
      [id],
    );
    return row && Post.rehydrate(toState(row));
  }

  save(post: Post): Promise<void> {
    const { id, title, body, build, updatedAt } = post.toState();
    return this.translating(async () => {
      const { manager } = this.unitOfWork;
      await manager.query(
        `UPDATE posts SET title = $2, body = $3, champion_id = $4, updated_at = $5 WHERE id = $1`,
        [id, title, body, build?.championId ?? null, updatedAt],
      );
      await manager.query(`DELETE FROM post_items WHERE post_id = $1`, [id]);
      await this.addItems(id, build);
    });
  }

  async remove(id: string): Promise<void> {
    await this.unitOfWork.manager.query(`DELETE FROM posts WHERE id = $1`, [id]);
  }

  private async addItems(postId: string, build: PostState['build']): Promise<void> {
    if (!build) return;
    await this.unitOfWork.manager.query(
      `INSERT INTO post_items (post_id, position, item_id)
       SELECT $1, position, item_id
       FROM unnest($2::int[]) WITH ORDINALITY AS items (item_id, position)`,
      [postId, build.itemIds],
    );
  }

  private async translating(work: () => Promise<void>): Promise<void> {
    try {
      await work();
    } catch (error) {
      throw translateViolation(error, ERROR_BY_CONSTRAINT);
    }
  }
}
