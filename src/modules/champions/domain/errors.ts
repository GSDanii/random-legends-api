import type { AppError } from '../../../building-blocks/domain/app-error';

export const championNotFound: AppError = {
  kind: 'not-found',
  code: 'champion_not_found',
  message: 'The champion does not exist',
};

export const catalogNotReady: AppError = {
  kind: 'unavailable',
  code: 'catalog_not_ready',
  message: 'The catalog does not have enough data for a build yet',
};

export const catalogSourceUnavailable = (detail: string): AppError => ({
  kind: 'unavailable',
  code: 'catalog_source_unavailable',
  message: `Data Dragon is not usable: ${detail}`,
});

export const catalogIncomplete: AppError = {
  kind: 'unavailable',
  code: 'catalog_incomplete',
  message: 'The downloaded catalog lacks champions, boots or legendary items',
};
