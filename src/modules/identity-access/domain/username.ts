import { InvalidUsernameError } from './errors';

const FORMAT = /^[A-Za-z0-9_]{3,20}$/;

export class Username {
  private constructor(readonly value: string) {}

  static create(input: string): Username {
    if (!FORMAT.test(input)) throw new InvalidUsernameError();
    return new Username(input);
  }
}
