import type { PostProps } from '#community/domain/entity/post.entity';
import type { PageCursor } from '#shared/domain/criteria/cursor-page';

export type PostRecord = PostProps & { readonly commentCount: number };

export interface PostCriteria {
  readonly championId?: string | undefined;
  /** Only posts older than this one. */
  readonly after?: PageCursor | undefined;
  readonly limit: number;
}

export abstract class PostRepository {
  /** The most recent first, by id when created at once. */
  abstract matching(criteria: PostCriteria): Promise<PostRecord[]>;
  abstract get(id: string): Promise<PostRecord | null>;
  abstract existsById(id: string): Promise<boolean>;
  /** False when there was no such post. */
  abstract delete(id: string): Promise<boolean>;
}
