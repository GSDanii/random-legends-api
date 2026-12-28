import { Command } from '#shared/domain/bus/command';

export class RegisterUserCommand extends Command {
  constructor(
    public readonly email: string,
    public readonly username: string,
    public readonly password: string,
  ) {
    super();
  }
}
