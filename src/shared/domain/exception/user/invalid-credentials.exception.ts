import { UnauthorizedException } from '#shared/domain/exception/unauthorized.exception';

export class InvalidCredentialsException extends UnauthorizedException {
  constructor() {
    super('invalid_credentials', 'Invalid email or password');
  }
}
