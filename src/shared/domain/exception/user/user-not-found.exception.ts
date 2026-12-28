import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class UserNotFoundException extends NotFoundException {
  constructor() {
    super('user_not_found', 'No user has that email address');
  }
}
