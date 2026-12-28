import type { Post } from '#community/domain/entity/post.entity';

export abstract class UpdatePostTransactionalService {
  /** Replaces a post and its items in one transaction. False when there was no such post. */
  abstract execute(post: Post): Promise<boolean>;
}
