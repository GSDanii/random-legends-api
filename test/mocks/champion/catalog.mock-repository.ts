import type { CatalogRepository } from '#champion/domain/repository/catalog.repository';

export class CatalogMockRepository implements CatalogRepository {
  getVersion = jest.fn();
  getBuildPool = jest.fn();
  describe = jest.fn();
  describeByKeys = jest.fn();
}
