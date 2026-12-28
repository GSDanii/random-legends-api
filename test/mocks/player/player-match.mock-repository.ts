import type { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';

export class PlayerMatchMockRepository implements PlayerMatchRepository {
  findByIds = jest.fn();
  save = jest.fn();
}
