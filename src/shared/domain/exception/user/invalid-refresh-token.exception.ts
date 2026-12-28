import { UnauthorizedException } from '#shared/domain/exception/unauthorized.exception';

export class InvalidRefreshTokenException extends UnauthorizedException {
  constructor() {
    super('invalid_refresh_token', 'The refresh token is not valid');
  }
}
