import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class CommentNotFoundException extends NotFoundException {
  constructor() {
    super('comment_not_found', 'The comment does not exist');
  }
}
