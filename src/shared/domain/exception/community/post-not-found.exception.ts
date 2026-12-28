import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class PostNotFoundException extends NotFoundException {
  constructor() {
    super('post_not_found', 'The post does not exist');
  }
}
