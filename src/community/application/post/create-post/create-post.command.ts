import type { PostContentInput } from '#community/domain/value-object/post-content.value-object';
import { Command } from '#shared/domain/bus/command';

export class CreatePostCommand extends Command {
  constructor(
    public readonly authorId: string,
    public readonly content: PostContentInput,
  ) {
    super();
  }
}
