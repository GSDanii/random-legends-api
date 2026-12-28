import type { SaveCatalogTransactionalService } from '#champion/domain/service/save-catalog.transactional-service';

export class SaveCatalogMockTransactionalService implements SaveCatalogTransactionalService {
  execute = jest.fn();
}
