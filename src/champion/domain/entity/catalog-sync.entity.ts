/** The catalog version that was last saved. There is a single one. */
export class CatalogSync {
  private constructor(
    readonly id: boolean,
    readonly version: string,
    readonly syncedAt: Date,
  ) {}

  static create(version: string, syncedAt: Date): CatalogSync {
    return new CatalogSync(true, version, syncedAt);
  }
}
