import { Command } from '#shared/domain/bus/command';

export class PromoteUserCommand extends Command {
  constructor(public readonly email: string) {
    super();
  }
}
