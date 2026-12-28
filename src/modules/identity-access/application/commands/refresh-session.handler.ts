import type { Clock } from '../../../../building-blocks/application/clock';
import type { CommandHandler } from '../../../../building-blocks/application/command-handler';
import type { UnitOfWork } from '../../../../building-blocks/application/unit-of-work';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, ok, type Result } from '../../../../building-blocks/domain/result';
import { invalidRefreshToken } from '../../domain/errors';
import { RefreshToken } from '../../domain/refresh-token';
import type { AuthTokens } from '../auth-tokens';
import type { AccessTokenIssuer } from '../ports/access-token';
import type { RefreshTokenGenerator } from '../ports/refresh-token-generator';
import type { SessionRepository } from '../ports/session.repository';
import type { UserRepository } from '../ports/user.repository';

export interface RefreshSessionCommand {
  readonly refreshToken: string;
}

export class RefreshSessionHandler implements CommandHandler<
  RefreshSessionCommand,
  Result<AuthTokens, AppError>
> {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly refreshTokens: RefreshTokenGenerator,
    private readonly accessTokens: AccessTokenIssuer,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: Clock,
  ) {}

  async execute(command: RefreshSessionCommand): Promise<Result<AuthTokens, AppError>> {
    const tokenHash = this.refreshTokens.hash(command.refreshToken);
    const outcome = await this.unitOfWork.run(() => this.rotate(tokenHash));
    if (!outcome.ok) return outcome;
    // The reuse becomes a failure only here: failing inside would roll the revocation back.
    return outcome.value === 'reused' ? err(invalidRefreshToken) : ok(outcome.value);
  }

  private async rotate(tokenHash: string): Promise<Result<AuthTokens | 'reused', AppError>> {
    const found = await this.sessions.lockByRefreshTokenHash(tokenHash);
    if (!found) return err(invalidRefreshToken);

    const { session, refreshToken } = found;
    const now = this.clock.now();
    if (refreshToken.isExpired(now) || !session.isActive(now)) return err(invalidRefreshToken);

    if (refreshToken.isConsumed) {
      session.revoke(now);
      await this.sessions.saveRevocation(session);
      return ok('reused');
    }

    const user = await this.users.findById(session.userId);
    if (!user) return err(invalidRefreshToken);

    refreshToken.consume(now);
    const next = this.refreshTokens.generate();
    await this.sessions.saveConsumption(refreshToken);
    await this.sessions.addRefreshToken(RefreshToken.issue(session, next.hash, now));
    const access = await this.accessTokens.issue({
      userId: user.id,
      sessionId: session.id,
      role: user.role,
    });
    return ok({ accessToken: access.token, refreshToken: next.token, expiresIn: access.expiresIn });
  }
}
