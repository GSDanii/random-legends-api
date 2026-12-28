import type { ChampionTag } from '#champion/domain/enum/champion-tag.enum';
import { Query } from '#shared/domain/bus/query';

export class SearchChampionsQuery extends Query {
  constructor(
    public readonly page: number,
    public readonly pageSize: number,
    public readonly tag?: ChampionTag | undefined,
    public readonly search?: string | undefined,
  ) {
    super();
  }
}
