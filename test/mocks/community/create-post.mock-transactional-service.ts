import type { CreatePostTransactionalService } from '#community/domain/service/create-post.transactional-service';

export class CreatePostMockTransactionalService implements CreatePostTransactionalService {
  execute = jest.fn();
}
