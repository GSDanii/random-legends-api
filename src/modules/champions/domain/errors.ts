import { AppError } from '#/building-blocks/domain/app-error';

export class ChampionNotFoundError extends AppError {
  constructor() {
    super('not-found', 'champion_not_found', 'The champion does not exist');
  }
}

export class CatalogNotReadyError extends AppError {
  constructor() {
    super(
      'unavailable',
      'catalog_not_ready',
      'The catalog does not have enough data for a build yet',
    );
  }
}

export class CatalogSourceUnavailableError extends AppError {
  constructor(detail: string) {
    super('unavailable', 'catalog_source_unavailable', `Data Dragon is not usable: ${detail}`);
  }
}

export class CatalogIncompleteError extends AppError {
  constructor() {
    super(
      'unavailable',
      'catalog_incomplete',
      'The downloaded catalog lacks champions, boots or legendary items',
    );
  }
}
