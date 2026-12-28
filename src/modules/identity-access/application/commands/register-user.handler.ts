import type { Clock } from '../../../../building-blocks/application/clock';
import type { CommandHandler } from '../../../../building-blocks/application/command-handler';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import { Email } from '../../domain/email';
import { PlainPassword } from '../../domain/plain-password';
import { User, type UserState } from '../../domain/user';
import { Username } from '../../domain/username';
import type { PasswordHasher } from '../ports/password-hasher';
import type { UserRepository } from '../ports/user.repository';

export interface RegisterUserCommand {
  readonly email: string;
  readonly username: string;
  readonly password: string;
}

export type RegisteredUser = Omit<UserState, 'passwordHash'>;

export class RegisterUserHandler implements CommandHandler<
  RegisterUserCommand,
  Result<RegisteredUser, AppError>
> {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly clock: Clock,
  ) {}

  async execute(command: RegisterUserCommand): Promise<Result<RegisteredUser, AppError>> {
    const email = Email.create(command.email);
    if (!email.ok) return email;
    const username = Username.create(command.username);
    if (!username.ok) return username;
    const password = PlainPassword.create(command.password);
    if (!password.ok) return password;

    const user = User.create({
      email: email.value,
      username: username.value,
      passwordHash: await this.hasher.hash(password.value.reveal()),
      now: this.clock.now(),
    });
    const added = await this.users.add(user);
    if (!added.ok) return err(added.error);

    const { id, role, createdAt } = user.toState();
    return ok({
      id,
      email: email.value.value,
      username: username.value.value,
      role,
      createdAt,
    });
  }
}
