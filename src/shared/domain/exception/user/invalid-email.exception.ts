import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidEmailException extends BadRequestException {
  constructor() {
    super('invalid_email', 'The email address is not valid');
  }
}
