import { Query } from '#shared/domain/bus/query';

export class GetPostQuery extends Query {
  constructor(public readonly id: string) {
    super();
  }
}
