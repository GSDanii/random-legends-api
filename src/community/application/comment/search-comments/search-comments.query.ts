import type { PageCursor } from '#shared/domain/criteria/cursor-page';
import { Query } from '#shared/domain/bus/query';

export class SearchCommentsQuery extends Query {
  constructor(
    public readonly postId: string,
    public readonly limit: number,
    public readonly after?: PageCursor,
  ) {
    super();
  }
}
