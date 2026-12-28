import { Query } from '#shared/domain/bus/query';

export class GetMatchQuery extends Query {
  constructor(
    public readonly userId: string,
    public readonly matchId: string,
  ) {
    super();
  }
}
