export class FavouriteChampion {
  private constructor(
    readonly userId: string,
    readonly championId: string,
    readonly createdAt: Date,
  ) {}

  static create(userId: string, championId: string, createdAt: Date): FavouriteChampion {
    return new FavouriteChampion(userId, championId, createdAt);
  }
}
