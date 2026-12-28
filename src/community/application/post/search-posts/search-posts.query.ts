import type { PageCursor } from '#shared/domain/criteria/cursor-page';
import { Query } from '#shared/domain/bus/query';

export class SearchPostsQuery extends Query {
  constructor(
    public readonly limit: number,
    public readonly championId?: string,
    public readonly after?: PageCursor,
  ) {
    super();
  }
}
