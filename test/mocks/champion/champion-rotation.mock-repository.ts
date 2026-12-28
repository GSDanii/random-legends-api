import type { ChampionRotationRepository } from '#champion/domain/repository/champion-rotation.repository';

export class ChampionRotationMockRepository implements ChampionRotationRepository {
  getCurrent = jest.fn();
}
