import type { CanActivate, ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { UserRole } from '#user/domain/enum/user-role.enum';
import type { AccessTokenManager } from '#user/domain/service/access-token-manager.service';
import { UnauthenticatedException } from '#shared/domain/exception/user/unauthenticated.exception';
import type { AuthenticatedRequest } from '#shared/infrastructure/decorators/current-user.decorator';
import { IS_PUBLIC } from '#shared/infrastructure/decorators/public.decorator';

export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly accessTokens: AccessTokenManager,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
    const claims =
      scheme?.toLowerCase() === 'bearer' && token ? await this.accessTokens.verify(token) : null;
    if (!claims) throw new UnauthenticatedException();

    const { userId, sessionId, role } = claims;
    // The shared layer cannot know the enum of this context.
    request.user = { userId, sessionId, role: role === UserRole.Admin ? 'ADMIN' : 'USER' };
    return true;
  }
}
