import type { Comment } from '#community/domain/entity/comment.entity';
import type { PageCursor } from '#shared/domain/criteria/cursor-page';

export type CommentRecord = Pick<Comment, 'id' | 'postId' | 'authorId' | 'body' | 'createdAt'>;

export interface CommentCriteria {
  readonly postId: string;
  /** Only comments newer than this one. */
  readonly after?: PageCursor | undefined;
  readonly limit: number;
}

export abstract class CommentRepository {
  /** The oldest first, by id when created at once. */
  abstract matching(criteria: CommentCriteria): Promise<CommentRecord[]>;
  abstract get(id: string): Promise<Comment | null>;
  /** Fails when the post or the author does not exist. */
  abstract save(comment: Comment): Promise<void>;
  /** False when there was no such comment. */
  abstract delete(id: string): Promise<boolean>;
}
