import type { ChampionRepository } from '#champion/domain/repository/champion.repository';

export class ChampionMockRepository implements ChampionRepository {
  matching = jest.fn();
  get = jest.fn();
  existsById = jest.fn();
}
