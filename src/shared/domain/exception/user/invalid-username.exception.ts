import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidUsernameException extends BadRequestException {
  constructor() {
    super('invalid_username', 'The username must be 3 to 20 letters, digits or underscores');
  }
}
