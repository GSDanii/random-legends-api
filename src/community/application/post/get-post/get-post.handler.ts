import type {
  PostView,
  PostViewBuilder,
} from '#community/application/post/post-view-builder.service';
import type { PostGetter } from '#community/domain/service/post-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { GetPostQuery } from './get-post.query';

export class GetPostHandler implements QueryHandler<GetPostQuery, PostView> {
  constructor(
    private readonly posts: PostGetter,
    private readonly views: PostViewBuilder,
  ) {}

  async handle({ id }: GetPostQuery): Promise<PostView> {
    return await this.views.buildOne(await this.posts.get(id));
  }
}
