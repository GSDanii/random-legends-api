import { ServiceUnavailableException } from '#shared/domain/exception/service-unavailable.exception';

export class CatalogIncompleteException extends ServiceUnavailableException {
  constructor() {
    super('catalog_incomplete', 'The downloaded catalog lacks champions, boots or legendary items');
  }
}
