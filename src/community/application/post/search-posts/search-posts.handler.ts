import type {
  PostView,
  PostViewBuilder,
} from '#community/application/post/post-view-builder.service';
import type { PostRepository } from '#community/domain/repository/post.repository';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import { type CursorPage, toCursorPage } from '#shared/domain/criteria/cursor-page';
import type { SearchPostsQuery } from './search-posts.query';

export class SearchPostsHandler implements QueryHandler<SearchPostsQuery, CursorPage<PostView>> {
  constructor(
    private readonly posts: PostRepository,
    private readonly viewBuilder: PostViewBuilder,
  ) {}

  async handle({ limit, championId, after }: SearchPostsQuery): Promise<CursorPage<PostView>> {
    const rows = await this.posts.matching({ championId, after, limit: limit + 1 });
    const { items, next } = toCursorPage(rows, limit);
    return { items: await this.viewBuilder.buildViews(items), next };
  }
}
