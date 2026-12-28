import type { AuthTokens } from '#user/application/auth/auth-tokens';
import type { AccessTokenManager } from '#user/domain/service/access-token-manager.service';
import type { RefreshTokenGenerator } from '#user/domain/service/refresh-token-generator.service';
import type { RotateRefreshTokenTransactionalService } from '#user/domain/service/rotate-refresh-token.transactional-service';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { InvalidRefreshTokenException } from '#shared/domain/exception/user/invalid-refresh-token.exception';
import type { RefreshSessionCommand } from './refresh-session.command';

export class RefreshSessionHandler implements CommandHandler<RefreshSessionCommand, AuthTokens> {
  constructor(
    private readonly rotateRefreshToken: RotateRefreshTokenTransactionalService,
    private readonly refreshTokens: RefreshTokenGenerator,
    private readonly accessTokens: AccessTokenManager,
  ) {}

  async handle(command: RefreshSessionCommand): Promise<AuthTokens> {
    const next = this.refreshTokens.generate();
    const rotated = await this.rotateRefreshToken.execute(
      this.refreshTokens.hash(command.refreshToken),
      next.hash,
      new Date(),
    );
    if (!rotated) throw new InvalidRefreshTokenException();
    const { session, user } = rotated;

    const access = await this.accessTokens.issue({
      userId: user.id,
      sessionId: session.id,
      role: user.role,
    });
    return {
      accessToken: access.token,
      refreshToken: next.token,
      expiresIn: access.expiresIn,
    };
  }
}
