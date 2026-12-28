import { ServiceUnavailableException } from '#shared/domain/exception/service-unavailable.exception';

export class DataDragonUnavailableException extends ServiceUnavailableException {
  constructor(detail: string) {
    super('catalog_source_unavailable', `Data Dragon is not usable: ${detail}`);
  }
}
