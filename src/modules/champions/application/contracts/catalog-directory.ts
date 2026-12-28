export interface CatalogEntry<TId> {
  readonly id: TId;
  readonly name: string;
  readonly imageUrl: string;
}

export interface CatalogDescription {
  readonly champions: ReadonlyMap<string, CatalogEntry<string>>;
  /** Includes the items no longer available, so what already uses them can still show them. */
  readonly items: ReadonlyMap<number, CatalogEntry<number>>;
}

/** What other modules can ask about the catalog. Unknown ids are left out. */
export interface CatalogDirectory {
  describe(championIds: readonly string[], itemIds: readonly number[]): Promise<CatalogDescription>;
}

export const CATALOG_DIRECTORY = Symbol('CatalogDirectory');
