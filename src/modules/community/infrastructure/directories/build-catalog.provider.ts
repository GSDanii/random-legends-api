import type { FactoryProvider } from '@nestjs/common';
import {
  CATALOG_DIRECTORY,
  type CatalogDirectory,
} from '#/modules/champions/application/contracts/catalog-directory';
import type { BuildCatalog } from '#/modules/community/application/ports/build-catalog';

export const BUILD_CATALOG = Symbol('BuildCatalog');

export const buildCatalogProvider: FactoryProvider<BuildCatalog> = {
  provide: BUILD_CATALOG,
  inject: [CATALOG_DIRECTORY],
  useFactory: (catalog: CatalogDirectory) => catalog,
};
