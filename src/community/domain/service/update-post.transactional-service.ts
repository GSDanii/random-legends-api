import type { Post } from '#community/domain/entity/post.entity';

export abstract class UpdatePostTransactionalService {
  abstract execute(post: Post): Promise<boolean>;
}
