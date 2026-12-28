import type { PageCursor } from '#/building-blocks/application/cursor-page';
import type { PostState } from '#/modules/community/domain/post';

export type PostRecord = PostState & { readonly commentCount: number };

export interface PostListFilter {
  readonly championId?: string | undefined;
  /** Only posts older than this one. */
  readonly after?: PageCursor | undefined;
  readonly limit: number;
}

export interface PostFinder {
  /** The most recent first, by id when created at once. */
  list(filter: PostListFilter): Promise<PostRecord[]>;
  findById(id: string): Promise<PostRecord | undefined>;
}
