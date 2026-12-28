import type { PageCursor } from '#/building-blocks/application/cursor-page';
import type { CommentState } from '#/modules/community/domain/comment';

export interface CommentListFilter {
  readonly postId: string;
  /** Only comments newer than this one. */
  readonly after?: PageCursor | undefined;
  readonly limit: number;
}

export interface CommentFinder {
  postExists(postId: string): Promise<boolean>;
  /** The oldest first, by id when created at once. */
  list(filter: CommentListFilter): Promise<CommentState[]>;
}
