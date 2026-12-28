import { ServiceUnavailableException } from '#shared/domain/exception/service-unavailable.exception';

export class CatalogNotReadyException extends ServiceUnavailableException {
  constructor() {
    super('catalog_not_ready', 'The catalog does not have enough data for a build yet');
  }
}
