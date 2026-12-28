import { User, type UserProfile } from '#user/domain/entity/user.entity';
import type { UserRepository } from '#user/domain/repository/user.repository';
import type { PasswordHasher } from '#user/domain/service/password-hasher.service';
import { Email } from '#user/domain/value-object/email.value-object';
import { PlainPassword } from '#user/domain/value-object/plain-password.value-object';
import { Username } from '#user/domain/value-object/username.value-object';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { EmailTakenException } from '#shared/domain/exception/user/email-taken.exception';
import { UsernameTakenException } from '#shared/domain/exception/user/username-taken.exception';
import type { RegisterUserCommand } from './register-user.command';

export class RegisterUserHandler implements CommandHandler<RegisterUserCommand, UserProfile> {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async handle(command: RegisterUserCommand): Promise<UserProfile> {
    const email = Email.create(command.email);
    const username = Username.create(command.username);
    const password = PlainPassword.create(command.password);
    // A simultaneous registration can pass both checks: the unique constraints still stop it.
    if (await this.users.existsByEmail(email.value)) throw new EmailTakenException();
    if (await this.users.existsByUsername(username.value)) throw new UsernameTakenException();

    const user = User.create({
      email,
      username,
      passwordHash: await this.hasher.hash(password.reveal()),
      now: new Date(),
    });
    await this.users.save(user);
    return user.toProfile();
  }
}
