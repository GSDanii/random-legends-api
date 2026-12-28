import type { SessionRepository } from '#user/domain/repository/session.repository';

export class SessionMockRepository implements SessionRepository {
  get = jest.fn();
  updateRevocation = jest.fn();
}
