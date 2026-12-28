import { InvalidUsernameException } from '#shared/domain/exception/user/invalid-username.exception';

const FORMAT = /^[A-Za-z0-9_]{3,20}$/;

export class Username {
  private constructor(readonly value: string) {}

  static create(input: string): Username {
    if (!FORMAT.test(input)) throw new InvalidUsernameException();
    return new Username(input);
  }
}
