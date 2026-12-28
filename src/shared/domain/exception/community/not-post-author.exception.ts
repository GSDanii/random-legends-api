import { ForbiddenException } from '#shared/domain/exception/forbidden.exception';

export class NotPostAuthorException extends ForbiddenException {
  constructor() {
    super('not_post_author', 'You are not allowed to do this to the post');
  }
}
