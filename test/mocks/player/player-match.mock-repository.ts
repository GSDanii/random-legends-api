import type { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';

export class PlayerMatchMockRepository implements PlayerMatchRepository {
  getByIds = jest.fn();
  save = jest.fn();
}
