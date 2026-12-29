export class DataDragonUrls {
  constructor(private readonly baseUrl: string) {}

  championImage(version: string, championId: string): string {
    return `${this.baseUrl}/cdn/${version}/img/champion/${championId}.png`;
  }

  championPortrait(championId: string): string {
    return `${this.baseUrl}/cdn/img/champion/loading/${championId}_0.jpg`;
  }

  itemImage(version: string, itemId: number): string {
    return `${this.baseUrl}/cdn/${version}/img/item/${itemId}.png`;
  }

  spellImage(version: string, image: string): string {
    return `${this.baseUrl}/cdn/${version}/img/spell/${image}`;
  }

  runeIcon(icon: string): string {
    return `${this.baseUrl}/cdn/img/${icon}`;
  }

  championSplash(championId: string, skin: number): string {
    return `${this.baseUrl}/cdn/img/champion/splash/${championId}_${skin}.jpg`;
  }
}
