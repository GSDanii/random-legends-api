import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import { Comment } from '#/modules/community/domain/comment';
import { PostNotFoundError } from '#/modules/community/domain/errors';
import { isUuid } from '#/modules/community/domain/identifiers';
import type { CommentRepository } from '#/modules/community/application/ports/comment.repository';

export interface CreateCommentCommand {
  readonly postId: string;
  readonly authorId: string;
  readonly body: string;
}

export class CreateCommentHandler implements CommandHandler<CreateCommentCommand, { id: string }> {
  constructor(
    private readonly comments: CommentRepository,
    private readonly clock: Clock,
  ) {}

  async execute(command: CreateCommentCommand): Promise<{ id: string }> {
    if (!isUuid(command.postId)) throw new PostNotFoundError();
    const comment = Comment.create({ ...command, now: this.clock.now() });
    // Storage says whether the post exists: asking first would leave a gap for it to be deleted.
    await this.comments.add(comment);
    return { id: comment.id };
  }
}
