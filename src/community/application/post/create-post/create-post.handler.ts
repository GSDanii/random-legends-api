import { Post } from '#community/domain/entity/post.entity';
import type { CreatePostTransactionalService } from '#community/domain/service/create-post.transactional-service';
import type { PostBuildChecker } from '#community/domain/service/post-build-checker.service';
import { PostContent } from '#community/domain/value-object/post-content.value-object';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import type { CreatePostCommand } from './create-post.command';

export class CreatePostHandler implements CommandHandler<CreatePostCommand, { id: string }> {
  constructor(
    private readonly buildChecker: PostBuildChecker,
    private readonly createPost: CreatePostTransactionalService,
  ) {}

  async handle(command: CreatePostCommand): Promise<{ id: string }> {
    const content = PostContent.create(command.content);
    await this.buildChecker.assertInCatalog(content.build);
    const post = Post.create({
      authorId: command.authorId,
      content,
      now: new Date(),
    });
    await this.createPost.execute(post);
    return { id: post.id };
  }
}
