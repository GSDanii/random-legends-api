import type { Post } from '#/modules/community/domain/post';

export interface PostRepository {
  /** Fails when the author, the champion or an item does not exist. */
  add(post: Post): Promise<void>;
  /** Locks the post until the transaction ends. */
  lock(id: string): Promise<Post | undefined>;
  /** Fails when the champion or an item does not exist. */
  save(post: Post): Promise<void>;
  remove(id: string): Promise<void>;
}
