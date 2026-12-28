import type { QueryHandler } from '#/building-blocks/application/query-handler';
import { PostNotFoundError } from '#/modules/community/domain/errors';
import { isUuid } from '#/modules/community/domain/identifiers';
import type { AuthorDirectory } from '#/modules/community/application/ports/author-directory';
import type { BuildCatalog } from '#/modules/community/application/ports/build-catalog';
import type { PostFinder } from '#/modules/community/application/ports/post.finder';
import { type PostView, toPostViews } from './post-view';

export interface GetPostQuery {
  readonly id: string;
}

export class GetPostHandler implements QueryHandler<GetPostQuery, PostView> {
  constructor(
    private readonly posts: PostFinder,
    private readonly authors: AuthorDirectory,
    private readonly catalog: BuildCatalog,
  ) {}

  async execute({ id }: GetPostQuery): Promise<PostView> {
    const record = isUuid(id) ? await this.posts.findById(id) : undefined;
    const [view] = record ? await toPostViews([record], this.authors, this.catalog) : [];
    if (!view) throw new PostNotFoundError();
    return view;
  }
}
