import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidPasswordException extends BadRequestException {
  constructor() {
    super('invalid_password', 'The password must be 12 to 128 characters long');
  }
}
