import { type CursorPage, cursorPage } from '#/building-blocks/application/cursor-page';
import type { QueryHandler } from '#/building-blocks/application/query-handler';
import type { AuthorDirectory } from '#/modules/community/application/ports/author-directory';
import type { BuildCatalog } from '#/modules/community/application/ports/build-catalog';
import type { PostFinder, PostListFilter } from '#/modules/community/application/ports/post.finder';
import { type PostView, toPostViews } from './post-view';

export class ListPostsHandler implements QueryHandler<PostListFilter, CursorPage<PostView>> {
  constructor(
    private readonly posts: PostFinder,
    private readonly authors: AuthorDirectory,
    private readonly catalog: BuildCatalog,
  ) {}

  async execute(filter: PostListFilter): Promise<CursorPage<PostView>> {
    const rows = await this.posts.list({ ...filter, limit: filter.limit + 1 });
    const { items, next } = cursorPage(rows, filter.limit);
    return { items: await toPostViews(items, this.authors, this.catalog), next };
  }
}
