/** Addresses of the images Riot publishes, which clients load directly. */
export class DataDragonUrls {
  constructor(private readonly baseUrl: string) {}

  championImage(version: string, championId: string): string {
    return `${this.baseUrl}/cdn/${version}/img/champion/${championId}.png`;
  }

  itemImage(version: string, itemId: number): string {
    return `${this.baseUrl}/cdn/${version}/img/item/${itemId}.png`;
  }

  // Splash art is not published per version.
  championSplash(championId: string, skin: number): string {
    return `${this.baseUrl}/cdn/img/champion/splash/${championId}_${skin}.jpg`;
  }
}
