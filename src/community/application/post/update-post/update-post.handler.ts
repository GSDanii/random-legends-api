import { Post } from '#community/domain/entity/post.entity';
import type { PostBuildChecker } from '#community/domain/service/post-build-checker.service';
import type { PostGetter } from '#community/domain/service/post-getter.service';
import type { UpdatePostTransactionalService } from '#community/domain/service/update-post.transactional-service';
import { PostContent } from '#community/domain/value-object/post-content.value-object';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { PostNotFoundException } from '#shared/domain/exception/community/post-not-found.exception';
import { isUuid } from '#shared/domain/lib/is-uuid';
import type { UpdatePostCommand } from './update-post.command';

export class UpdatePostHandler implements CommandHandler<UpdatePostCommand> {
  constructor(
    private readonly posts: PostGetter,
    private readonly buildChecker: PostBuildChecker,
    private readonly updatePost: UpdatePostTransactionalService,
  ) {}

  async handle({ id, actor, content }: UpdatePostCommand): Promise<void> {
    // Before the content: what cannot be a post is not found, whatever is sent to it.
    if (!isUuid(id)) throw new PostNotFoundException();
    const next = PostContent.create(content);

    // The author of a post never changes, so checking the permission before writing is safe.
    const post = Post.rehydrate(await this.posts.get(id));
    post.edit(actor, next, new Date());
    await this.buildChecker.check(next.build);
    if (!(await this.updatePost.execute(post))) throw new PostNotFoundException();
  }
}
