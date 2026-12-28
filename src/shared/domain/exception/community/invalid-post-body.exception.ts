import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidPostBodyException extends BadRequestException {
  constructor() {
    super(
      'invalid_post_body',
      'The text must be 1 to 3000 characters long, without null characters',
    );
  }
}
