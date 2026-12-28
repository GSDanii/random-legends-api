import { Query } from '#shared/domain/bus/query';

export class GetRiotAccountQuery extends Query {
  constructor(public readonly userId: string) {
    super();
  }
}
