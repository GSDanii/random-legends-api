import type { CommentRepository } from '#community/domain/repository/comment.repository';
import type { CommentGetter } from '#community/domain/service/comment-getter.service';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { CommentNotFoundException } from '#shared/domain/exception/community/comment-not-found.exception';
import type { DeleteCommentCommand } from './delete-comment.command';

export class DeleteCommentHandler implements CommandHandler<DeleteCommentCommand> {
  constructor(
    private readonly getter: CommentGetter,
    private readonly comments: CommentRepository,
  ) {}

  async handle({ id, actor }: DeleteCommentCommand): Promise<void> {
    const comment = await this.getter.get(id);
    comment.authorizeDeletion(actor);
    if (!(await this.comments.delete(comment.id))) throw new CommentNotFoundException();
  }
}
