export class ChampionSkin {
  private constructor(
    readonly championId: string,
    readonly num: number,
    readonly name: string,
  ) {}

  static create(championId: string, num: number, name: string): ChampionSkin {
    return new ChampionSkin(championId, num, name);
  }
}
