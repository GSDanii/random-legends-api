import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import { Email } from '#/modules/identity-access/domain/email';
import { InvalidCredentialsError } from '#/modules/identity-access/domain/errors';
import { PlainPassword } from '#/modules/identity-access/domain/plain-password';
import { RefreshToken } from '#/modules/identity-access/domain/refresh-token';
import { Session } from '#/modules/identity-access/domain/session';
import type { AuthTokens } from '#/modules/identity-access/application/auth-tokens';
import type { AccessTokenIssuer } from '#/modules/identity-access/application/ports/access-token';
import type { PasswordHasher } from '#/modules/identity-access/application/ports/password-hasher';
import type { RefreshTokenGenerator } from '#/modules/identity-access/application/ports/refresh-token-generator';
import type { SessionRepository } from '#/modules/identity-access/application/ports/session.repository';
import type { UserRepository } from '#/modules/identity-access/application/ports/user.repository';

export interface LoginCommand {
  readonly email: string;
  readonly password: string;
}

export class LoginHandler implements CommandHandler<LoginCommand, AuthTokens> {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly hasher: PasswordHasher,
    private readonly refreshTokens: RefreshTokenGenerator,
    private readonly accessTokens: AccessTokenIssuer,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: Clock,
    /** Hash of no one's password, produced by the same hasher. */
    private readonly decoyHash: string,
  ) {}

  async execute(command: LoginCommand): Promise<AuthTokens> {
    const email = Email.parse(command.email);
    const password = PlainPassword.parse(command.password);
    if (!email || !password) throw new InvalidCredentialsError();

    const user = await this.users.findByEmail(email.value);
    // An unknown email costs one verification too, so timing does not reveal it.
    const matches = await this.hasher.verify(
      user?.passwordHash ?? this.decoyHash,
      password.reveal(),
    );
    if (!user || !matches) throw new InvalidCredentialsError();

    return this.unitOfWork.run(async () => {
      const now = this.clock.now();
      const session = Session.create(user.id, now);
      const { token, hash } = this.refreshTokens.generate();
      await this.sessions.add(session);
      await this.sessions.addRefreshToken(RefreshToken.issue(session, hash, now));
      const access = await this.accessTokens.issue({
        userId: user.id,
        sessionId: session.id,
        role: user.role,
      });
      return { accessToken: access.token, refreshToken: token, expiresIn: access.expiresIn };
    });
  }
}
