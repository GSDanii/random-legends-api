import type { PublishedCatalogRepository } from '#champion/domain/repository/published-catalog.repository';

export class PublishedCatalogMockRepository implements PublishedCatalogRepository {
  getLatestVersion = jest.fn();
  getCatalog = jest.fn();
}
