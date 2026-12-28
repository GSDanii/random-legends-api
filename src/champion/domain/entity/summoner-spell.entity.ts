export class SummonerSpell {
  private constructor(
    readonly id: number,
    readonly name: string,
    readonly image: string,
  ) {}

  static create(id: number, name: string, image: string): SummonerSpell {
    return new SummonerSpell(id, name, image);
  }
}
