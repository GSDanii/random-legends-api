import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import type { Actor } from '#/modules/community/domain/actor';
import { CommentNotFoundError } from '#/modules/community/domain/errors';
import { isUuid } from '#/modules/community/domain/identifiers';
import type { CommentRepository } from '#/modules/community/application/ports/comment.repository';

export interface DeleteCommentCommand {
  readonly id: string;
  readonly actor: Actor;
}

export class DeleteCommentHandler implements CommandHandler<DeleteCommentCommand, void> {
  constructor(
    private readonly comments: CommentRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ id, actor }: DeleteCommentCommand): Promise<void> {
    if (!isUuid(id)) throw new CommentNotFoundError();

    await this.unitOfWork.run(async () => {
      const comment = await this.comments.lock(id);
      if (!comment) throw new CommentNotFoundError();
      comment.authorizeDeletion(actor);
      await this.comments.remove(comment.id);
    });
  }
}
