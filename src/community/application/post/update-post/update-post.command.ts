import type { Actor } from '#community/domain/value-object/actor.value-object';
import type { PostContentInput } from '#community/domain/value-object/post-content.value-object';
import { Command } from '#shared/domain/bus/command';

export class UpdatePostCommand extends Command {
  constructor(
    public readonly id: string,
    public readonly actor: Actor,
    public readonly content: PostContentInput,
  ) {
    super();
  }
}
