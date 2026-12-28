import type { MatchType } from '#player/domain/enum/match-type.enum';
import { Query } from '#shared/domain/bus/query';

export class SearchRivalMatchesQuery extends Query {
  constructor(
    public readonly userId: string,
    public readonly matchId: string,
    public readonly participantNumber: number,
    public readonly type: MatchType,
    public readonly page: number,
    public readonly pageSize: number,
  ) {
    super();
  }
}
