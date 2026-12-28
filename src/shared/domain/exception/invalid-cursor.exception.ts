import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidCursorException extends BadRequestException {
  constructor() {
    super('invalid_cursor', 'The cursor is not valid for this list');
  }
}
