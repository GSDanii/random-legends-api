import { Command } from '#shared/domain/bus/command';

export class LogoutCommand extends Command {
  constructor(public readonly sessionId: string) {
    super();
  }
}
