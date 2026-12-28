import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import type { Actor } from '#/modules/community/domain/actor';
import { PostNotFoundError } from '#/modules/community/domain/errors';
import { isUuid } from '#/modules/community/domain/identifiers';
import { PostContent, type PostContentInput } from '#/modules/community/domain/post-content';
import type { PostRepository } from '#/modules/community/application/ports/post.repository';

export interface UpdatePostCommand {
  readonly id: string;
  readonly actor: Actor;
  readonly content: PostContentInput;
}

export class UpdatePostHandler implements CommandHandler<UpdatePostCommand, void> {
  constructor(
    private readonly posts: PostRepository,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: Clock,
  ) {}

  async execute({ id, actor, content }: UpdatePostCommand): Promise<void> {
    if (!isUuid(id)) throw new PostNotFoundError();
    const next = PostContent.create(content);

    await this.unitOfWork.run(async () => {
      const post = await this.posts.lock(id);
      if (!post) throw new PostNotFoundError();
      post.edit(actor, next, this.clock.now());
      await this.posts.save(post);
    });
  }
}
