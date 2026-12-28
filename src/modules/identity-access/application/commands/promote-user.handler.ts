import type { CommandHandler } from '#/building-blocks/application/command-handler';
import { Email } from '#/modules/identity-access/domain/email';
import { UserNotFoundError } from '#/modules/identity-access/domain/errors';
import type { UserRepository } from '#/modules/identity-access/application/ports/user.repository';

export interface PromoteUserCommand {
  readonly email: string;
}

export class PromoteUserHandler implements CommandHandler<PromoteUserCommand, { email: string }> {
  constructor(private readonly users: UserRepository) {}

  async execute(command: PromoteUserCommand): Promise<{ email: string }> {
    const { value: email } = Email.create(command.email);
    const user = await this.users.findByEmail(email);
    if (!user) throw new UserNotFoundError();
    user.promoteToAdmin();
    await this.users.saveRole(user);
    return { email };
  }
}
