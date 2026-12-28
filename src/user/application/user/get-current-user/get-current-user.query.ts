import { Query } from '#shared/domain/bus/query';

export class GetCurrentUserQuery extends Query {
  constructor(public readonly userId: string) {
    super();
  }
}
