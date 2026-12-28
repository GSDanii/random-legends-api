import type { CanActivate, ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../../../http/auth/current-user.decorator';
import { IS_PUBLIC } from '../../../http/auth/public.decorator';
import { AppErrorException } from '../../../http/app-error.exception';
import type { AccessTokenVerifier } from '../application/ports/access-token';
import { unauthenticated } from '../../../building-blocks/domain/app-error';

export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly accessTokens: AccessTokenVerifier,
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
      scheme?.toLowerCase() === 'bearer' && token
        ? await this.accessTokens.verify(token)
        : undefined;
    if (!claims) throw new AppErrorException(unauthenticated);

    request.user = claims;
    return true;
  }
}
