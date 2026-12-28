import type { FavouriteChampionRepository } from '#champion/domain/repository/favourite-champion.repository';

export class FavouriteChampionMockRepository implements FavouriteChampionRepository {
  matching = jest.fn();
  save = jest.fn();
  delete = jest.fn();
}
