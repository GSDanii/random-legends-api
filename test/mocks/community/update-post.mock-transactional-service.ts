import type { UpdatePostTransactionalService } from '#community/domain/service/update-post.transactional-service';

export class UpdatePostMockTransactionalService implements UpdatePostTransactionalService {
  execute = jest.fn();
}
