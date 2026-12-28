import { ForbiddenException } from '#shared/domain/exception/forbidden.exception';

export class NotCommentAuthorException extends ForbiddenException {
  constructor() {
    super('not_comment_author', 'You are not allowed to do this to the comment');
  }
}
