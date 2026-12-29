export class Rune {
  private constructor(
    readonly id: number,
    readonly name: string,
    readonly icon: string,
  ) {}

  static create(id: number, name: string, icon: string): Rune {
    return new Rune(id, name, icon);
  }
}
