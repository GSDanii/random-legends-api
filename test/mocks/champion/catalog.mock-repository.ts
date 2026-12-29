import type { CatalogRepository } from '#champion/domain/repository/catalog.repository';

export class CatalogMockRepository implements CatalogRepository {
  getVersion = jest.fn();
  hasSpellsAndRunes = jest.fn();
  getBuildPool = jest.fn();
  getChampionsAndItems = jest.fn();
  getChampionsByKeys = jest.fn();
  getItemPictures = jest.fn();
  getSpellPictures = jest.fn();
  getRunePictures = jest.fn();
}
