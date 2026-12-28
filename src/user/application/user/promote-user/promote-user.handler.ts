import type { UserRepository } from '#user/domain/repository/user.repository';
import { Email } from '#user/domain/value-object/email.value-object';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { UserNotFoundException } from '#shared/domain/exception/user/user-not-found.exception';
import type { PromoteUserCommand } from './promote-user.command';

export class PromoteUserHandler implements CommandHandler<PromoteUserCommand, { email: string }> {
  constructor(private readonly users: UserRepository) {}

  async handle(command: PromoteUserCommand): Promise<{ email: string }> {
    const { value: email } = Email.create(command.email);
    const user = await this.users.getByEmail(email);
    if (!user) throw new UserNotFoundException();
    user.promoteToAdmin();
    await this.users.updateRole(user);
    return { email };
  }
}
