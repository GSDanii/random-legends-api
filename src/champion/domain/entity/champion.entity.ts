import type { ChampionSkin } from './champion-skin.entity';

export class Champion {
  private constructor(
    readonly id: string,
    readonly riotKey: number,
    readonly name: string,
    readonly title: string,
    readonly lore: string,
    readonly resource: string,
    readonly difficulty: number,
    readonly tags: string[],
    readonly allyTips: string[],
    readonly enemyTips: string[],
    readonly stats: Record<string, number>,
    readonly skins: ChampionSkin[],
  ) {}

  static create(props: Pick<Champion, keyof Champion>): Champion {
    return new Champion(
      props.id,
      props.riotKey,
      props.name,
      props.title,
      props.lore,
      props.resource,
      props.difficulty,
      props.tags,
      props.allyTips,
      props.enemyTips,
      props.stats,
      props.skins,
    );
  }

  static isId(value: string): boolean {
    return /^[A-Za-z0-9]+$/.test(value);
  }
}
