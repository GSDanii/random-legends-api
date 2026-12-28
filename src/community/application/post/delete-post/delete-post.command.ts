import type { Actor } from '#community/domain/value-object/actor.value-object';
import { Command } from '#shared/domain/bus/command';

export class DeletePostCommand extends Command {
  constructor(
    public readonly id: string,
    public readonly actor: Actor,
  ) {
    super();
  }
}
