import type { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import { Query } from '#shared/domain/bus/query';

export class GetRandomBuildQuery extends Query {
  constructor(public readonly tag?: ChampionTag | undefined) {
    super();
  }
}
