import { Query } from '#shared/domain/bus/query';

export class SearchFavouriteChampionsQuery extends Query {
  constructor(
    public readonly userId: string,
    public readonly page: number,
    public readonly pageSize: number,
  ) {
    super();
  }
}
