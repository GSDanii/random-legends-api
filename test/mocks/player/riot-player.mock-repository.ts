import type { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';

export class RiotPlayerMockRepository implements RiotPlayerRepository {
  getAccountByRiotId = jest.fn();
  existsOnPlatform = jest.fn();
  getLeague = jest.fn();
  getMatchIds = jest.fn();
  getFinishedMatch = jest.fn();
}
