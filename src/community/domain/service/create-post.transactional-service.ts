import type { Post } from '#community/domain/entity/post.entity';

export abstract class CreatePostTransactionalService {
  /** Saves a post and its items in one transaction. */
  abstract execute(post: Post): Promise<void>;
}
