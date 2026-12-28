import type { AppError } from '../../../../building-blocks/domain/app-error';
import type { Result } from '../../../../building-blocks/domain/result';
import type { Champion } from '../../domain/champion';
import type { PublishedItem } from '../../domain/item';

export interface PublishedCatalog {
  readonly champions: Champion[];
  readonly items: PublishedItem[];
}

export interface CatalogSource {
  latestVersion(): Promise<Result<string, AppError>>;
  download(version: string): Promise<Result<PublishedCatalog, AppError>>;
}
