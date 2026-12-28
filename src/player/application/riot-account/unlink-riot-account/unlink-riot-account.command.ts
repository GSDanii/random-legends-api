import { Command } from '#shared/domain/bus/command';

export class UnlinkRiotAccountCommand extends Command {
  constructor(public readonly userId: string) {
    super();
  }
}
