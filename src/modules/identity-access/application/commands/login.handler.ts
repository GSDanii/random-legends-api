import type { Clock } from '../../../../building-blocks/application/clock';
import type { CommandHandler } from '../../../../building-blocks/application/command-handler';
import type { UnitOfWork } from '../../../../building-blocks/application/unit-of-work';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import { Email } from '../../domain/email';
import { invalidCredentials } from '../../domain/errors';
import { PlainPassword } from '../../domain/plain-password';
import { RefreshToken } from '../../domain/refresh-token';
import { Session } from '../../domain/session';
import type { AuthTokens } from '../auth-tokens';
import type { AccessTokenIssuer } from '../ports/access-token';
import type { PasswordHasher } from '../ports/password-hasher';
import type { RefreshTokenGenerator } from '../ports/refresh-token-generator';
import type { SessionRepository } from '../ports/session.repository';
import type { UserRepository } from '../ports/user.repository';

export interface LoginCommand {
  readonly email: string;
  readonly password: string;
}

export class LoginHandler implements CommandHandler<LoginCommand, Result<AuthTokens, AppError>> {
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

  async execute(command: LoginCommand): Promise<Result<AuthTokens, AppError>> {
    const email = Email.create(command.email);
    const password = PlainPassword.create(command.password);
    if (!email.ok || !password.ok) return err(invalidCredentials);

    const user = await this.users.findByEmail(email.value.value);
    // An unknown email costs one verification too, so timing does not reveal it.
    const matches = await this.hasher.verify(
      user?.passwordHash ?? this.decoyHash,
      password.value.reveal(),
    );
    if (!user || !matches) return err(invalidCredentials);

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
      return ok({ accessToken: access.token, refreshToken: token, expiresIn: access.expiresIn });
    });
  }
}
