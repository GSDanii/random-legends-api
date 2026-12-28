import { Query } from '#shared/domain/bus/query';

export class GetLeagueQuery extends Query {
  constructor(public readonly userId: string) {
    super();
  }
}
