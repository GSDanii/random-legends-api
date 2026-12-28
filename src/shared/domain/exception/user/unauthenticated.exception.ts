import { UnauthorizedException } from '#shared/domain/exception/unauthorized.exception';

export class UnauthenticatedException extends UnauthorizedException {
  constructor() {
    super('unauthenticated', 'A valid access token is required');
  }
}
