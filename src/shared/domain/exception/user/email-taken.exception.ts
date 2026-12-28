import { ConflictException } from '#shared/domain/exception/conflict.exception';

export class EmailTakenException extends ConflictException {
  constructor() {
    super('email_taken', 'The email address is already registered');
  }
}
