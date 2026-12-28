import type { Post } from '#community/domain/entity/post.entity';

export abstract class CreatePostTransactionalService {
  abstract execute(post: Post): Promise<void>;
}
