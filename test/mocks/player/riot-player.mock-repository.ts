import type { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';

export class RiotPlayerMockRepository implements RiotPlayerRepository {
  findAccount = jest.fn();
  existsOnPlatform = jest.fn();
  getLeague = jest.fn();
  getMatchIds = jest.fn();
  getMatch = jest.fn();
}
