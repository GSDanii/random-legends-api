import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import type { Actor } from '#/modules/community/domain/actor';
import { PostNotFoundError } from '#/modules/community/domain/errors';
import { isUuid } from '#/modules/community/domain/identifiers';
import type { PostRepository } from '#/modules/community/application/ports/post.repository';

export interface DeletePostCommand {
  readonly id: string;
  readonly actor: Actor;
}

export class DeletePostHandler implements CommandHandler<DeletePostCommand, void> {
  constructor(
    private readonly posts: PostRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ id, actor }: DeletePostCommand): Promise<void> {
    if (!isUuid(id)) throw new PostNotFoundError();

    await this.unitOfWork.run(async () => {
      const post = await this.posts.lock(id);
      if (!post) throw new PostNotFoundError();
      post.authorizeDeletion(actor);
      await this.posts.remove(post.id);
    });
  }
}
