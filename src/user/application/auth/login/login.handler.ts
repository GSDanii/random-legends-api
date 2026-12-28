import type { AuthTokens } from '#user/application/auth/auth-tokens';
import { RefreshToken } from '#user/domain/entity/refresh-token.entity';
import { Session } from '#user/domain/entity/session.entity';
import type { UserRepository } from '#user/domain/repository/user.repository';
import type { AccessTokenManager } from '#user/domain/service/access-token-manager.service';
import type { CreateSessionTransactionalService } from '#user/domain/service/create-session.transactional-service';
import type { PasswordHasher } from '#user/domain/service/password-hasher.service';
import type { RefreshTokenGenerator } from '#user/domain/service/refresh-token-generator.service';
import { Email } from '#user/domain/value-object/email.value-object';
import { PlainPassword } from '#user/domain/value-object/plain-password.value-object';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { InvalidCredentialsException } from '#shared/domain/exception/user/invalid-credentials.exception';
import type { LoginCommand } from './login.command';

export class LoginHandler implements CommandHandler<LoginCommand, AuthTokens> {
  constructor(
    private readonly users: UserRepository,
    private readonly createSession: CreateSessionTransactionalService,
    private readonly hasher: PasswordHasher,
    private readonly refreshTokens: RefreshTokenGenerator,
    private readonly accessTokens: AccessTokenManager,
    /** Hash of no one's password, produced by the same hasher. */
    private readonly decoyHash: string,
  ) {}

  async handle(command: LoginCommand): Promise<AuthTokens> {
    const email = Email.parse(command.email);
    const password = PlainPassword.parse(command.password);
    if (!email || !password) throw new InvalidCredentialsException();

    const user = await this.users.getByEmail(email.value);
    // An unknown email costs one verification too, so timing does not reveal it.
    const matches = await this.hasher.verify(
      user?.passwordHash ?? this.decoyHash,
      password.reveal(),
    );
    if (!user || !matches) throw new InvalidCredentialsException();

    const now = new Date();
    const session = Session.create(user.id, now);
    const { token, hash } = this.refreshTokens.generate();
    await this.createSession.execute(session, RefreshToken.issue(session, hash, now));
    const access = await this.accessTokens.issue({
      userId: user.id,
      sessionId: session.id,
      role: user.role,
    });
    return { accessToken: access.token, refreshToken: token, expiresIn: access.expiresIn };
  }
}
