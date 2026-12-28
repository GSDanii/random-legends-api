import type { Comment } from '#community/domain/entity/comment.entity';
import type { PageCursor } from '#shared/domain/criteria/cursor-page';

export type CommentRecord = Pick<Comment, 'id' | 'postId' | 'authorId' | 'body' | 'createdAt'>;

export interface CommentCriteria {
  readonly postId: string;
  readonly after?: PageCursor | undefined;
  readonly limit: number;
}

export abstract class CommentRepository {
  abstract matching(criteria: CommentCriteria): Promise<CommentRecord[]>;
  abstract get(id: string): Promise<Comment | null>;
  abstract save(comment: Comment): Promise<void>;
  abstract delete(id: string): Promise<boolean>;
}
