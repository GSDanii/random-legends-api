/** Champions by the numeric key Riot gives them. */
export interface ChampionRotation {
  readonly championKeys: number[];
  readonly newPlayerChampionKeys: number[];
}

export abstract class ChampionRotationRepository {
  abstract getCurrent(): Promise<ChampionRotation>;
}
