import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import { Email } from '#/modules/identity-access/domain/email';
import { PlainPassword } from '#/modules/identity-access/domain/plain-password';
import { User, type UserState } from '#/modules/identity-access/domain/user';
import { Username } from '#/modules/identity-access/domain/username';
import type { PasswordHasher } from '#/modules/identity-access/application/ports/password-hasher';
import type { UserRepository } from '#/modules/identity-access/application/ports/user.repository';

export interface RegisterUserCommand {
  readonly email: string;
  readonly username: string;
  readonly password: string;
}

export type RegisteredUser = Omit<UserState, 'passwordHash'>;

export class RegisterUserHandler implements CommandHandler<RegisterUserCommand, RegisteredUser> {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly clock: Clock,
  ) {}

  async execute(command: RegisterUserCommand): Promise<RegisteredUser> {
    const email = Email.create(command.email);
    const username = Username.create(command.username);
    const password = PlainPassword.create(command.password);

    const user = User.create({
      email,
      username,
      passwordHash: await this.hasher.hash(password.reveal()),
      now: this.clock.now(),
    });
    await this.users.add(user);

    const { id, role, createdAt } = user.toState();
    return { id, email: email.value, username: username.value, role, createdAt };
  }
}
