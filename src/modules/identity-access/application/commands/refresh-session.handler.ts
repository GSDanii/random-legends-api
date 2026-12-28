import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import type { UnitOfWork } from '#/building-blocks/application/unit-of-work';
import { InvalidRefreshTokenError } from '#/modules/identity-access/domain/errors';
import { RefreshToken } from '#/modules/identity-access/domain/refresh-token';
import type { AuthTokens } from '#/modules/identity-access/application/auth-tokens';
import type { AccessTokenIssuer } from '#/modules/identity-access/application/ports/access-token';
import type { RefreshTokenGenerator } from '#/modules/identity-access/application/ports/refresh-token-generator';
import type { SessionRepository } from '#/modules/identity-access/application/ports/session.repository';
import type { UserRepository } from '#/modules/identity-access/application/ports/user.repository';

export interface RefreshSessionCommand {
  readonly refreshToken: string;
}

export class RefreshSessionHandler implements CommandHandler<RefreshSessionCommand, AuthTokens> {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly refreshTokens: RefreshTokenGenerator,
    private readonly accessTokens: AccessTokenIssuer,
    private readonly unitOfWork: UnitOfWork,
    private readonly clock: Clock,
  ) {}

  async execute(command: RefreshSessionCommand): Promise<AuthTokens> {
    const tokenHash = this.refreshTokens.hash(command.refreshToken);
    const outcome = await this.unitOfWork.run(() => this.rotate(tokenHash));
    // The reuse becomes a failure only here: throwing inside would roll the revocation back.
    if (outcome === 'reused') throw new InvalidRefreshTokenError();
    return outcome;
  }

  private async rotate(tokenHash: string): Promise<AuthTokens | 'reused'> {
    const found = await this.sessions.lockByRefreshTokenHash(tokenHash);
    if (!found) throw new InvalidRefreshTokenError();

    const { session, refreshToken } = found;
    const now = this.clock.now();
    if (refreshToken.isExpired(now) || !session.isActive(now)) throw new InvalidRefreshTokenError();

    if (refreshToken.isConsumed) {
      session.revoke(now);
      await this.sessions.saveRevocation(session);
      return 'reused';
    }

    const user = await this.users.findById(session.userId);
    if (!user) throw new InvalidRefreshTokenError();

    refreshToken.consume(now);
    const next = this.refreshTokens.generate();
    await this.sessions.saveConsumption(refreshToken);
    await this.sessions.addRefreshToken(RefreshToken.issue(session, next.hash, now));
    const access = await this.accessTokens.issue({
      userId: user.id,
      sessionId: session.id,
      role: user.role,
    });
    return { accessToken: access.token, refreshToken: next.token, expiresIn: access.expiresIn };
  }
}
