import { Command } from '#shared/domain/bus/command';

export class CreateCommentCommand extends Command {
  constructor(
    public readonly postId: string,
    public readonly authorId: string,
    public readonly body: string,
  ) {
    super();
  }
}
