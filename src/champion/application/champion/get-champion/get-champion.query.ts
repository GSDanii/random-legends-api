import { Query } from '#shared/domain/bus/query';

export class GetChampionQuery extends Query {
  constructor(public readonly id: string) {
    super();
  }
}
