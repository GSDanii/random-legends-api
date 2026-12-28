import { ConflictException } from '#shared/domain/exception/conflict.exception';

export class UsernameTakenException extends ConflictException {
  constructor() {
    super('username_taken', 'The username is already taken');
  }
}
