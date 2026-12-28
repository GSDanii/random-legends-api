import { Command } from '#shared/domain/bus/command';

export class RefreshSessionCommand extends Command {
  constructor(public readonly refreshToken: string) {
    super();
  }
}
