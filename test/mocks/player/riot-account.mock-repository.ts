import type { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';

export class RiotAccountMockRepository implements RiotAccountRepository {
  get = jest.fn();
  delete = jest.fn();
}
