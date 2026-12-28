import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidCommentBodyException extends BadRequestException {
  constructor() {
    super(
      'invalid_comment_body',
      'The comment must be 1 to 1000 characters long, without null characters',
    );
  }
}
