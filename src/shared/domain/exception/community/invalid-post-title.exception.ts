import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidPostTitleException extends BadRequestException {
  constructor() {
    super(
      'invalid_post_title',
      'The title must be 3 to 120 characters long, without null characters',
    );
  }
}
