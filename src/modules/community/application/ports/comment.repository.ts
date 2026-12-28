import type { Comment } from '#/modules/community/domain/comment';

export interface CommentRepository {
  /** Fails when the post or the author does not exist. */
  add(comment: Comment): Promise<void>;
  /** Locks the comment until the transaction ends. */
  lock(id: string): Promise<Comment | undefined>;
  remove(id: string): Promise<void>;
}
