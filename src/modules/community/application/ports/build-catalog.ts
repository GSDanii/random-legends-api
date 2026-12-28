export interface BuildPiece<TId> {
  readonly id: TId;
  readonly name: string;
  readonly imageUrl: string;
}

export interface BuildCatalog {
  describe(
    championIds: readonly string[],
    itemIds: readonly number[],
  ): Promise<{
    readonly champions: ReadonlyMap<string, BuildPiece<string>>;
    readonly items: ReadonlyMap<number, BuildPiece<number>>;
  }>;
}
