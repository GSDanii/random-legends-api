import type { CreateSessionTransactionalService } from '#user/domain/service/create-session.transactional-service';

export class CreateSessionMockTransactionalService implements CreateSessionTransactionalService {
  execute = jest.fn();
}
