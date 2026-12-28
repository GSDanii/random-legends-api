import type { PostProps } from '#community/domain/entity/post.entity';
import type { PageCursor } from '#shared/domain/criteria/cursor-page';

export type PostRecord = PostProps & { readonly commentCount: number };

export interface PostCriteria {
  readonly championId?: string | undefined;
  readonly after?: PageCursor | undefined;
  readonly limit: number;
}

export abstract class PostRepository {
  abstract matching(criteria: PostCriteria): Promise<PostRecord[]>;
  abstract get(id: string): Promise<PostRecord | null>;
  abstract existsById(id: string): Promise<boolean>;
  abstract delete(id: string): Promise<boolean>;
}
