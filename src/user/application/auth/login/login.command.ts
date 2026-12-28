import { Command } from '#shared/domain/bus/command';

export class LoginCommand extends Command {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {
    super();
  }
}
