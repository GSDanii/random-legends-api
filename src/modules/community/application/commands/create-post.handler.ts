import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import { Post } from '#/modules/community/domain/post';
import { PostContent, type PostContentInput } from '#/modules/community/domain/post-content';
import type { PostRepository } from '#/modules/community/application/ports/post.repository';

export interface CreatePostCommand {
  readonly authorId: string;
  readonly content: PostContentInput;
}

export class CreatePostHandler implements CommandHandler<CreatePostCommand, { id: string }> {
  constructor(
    private readonly posts: PostRepository,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: Clock,
  ) {}

  async execute(command: CreatePostCommand): Promise<{ id: string }> {
    const post = Post.create({
      authorId: command.authorId,
      content: PostContent.create(command.content),
      now: this.clock.now(),
    });
    // The post and its items are written together.
    await this.unitOfWork.run(() => this.posts.add(post));
    return { id: post.id };
  }
}
