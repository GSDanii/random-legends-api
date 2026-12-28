import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export interface InvalidField {
  readonly path: string;
  readonly message: string;
}

export class InvalidRequestException extends BadRequestException {
  constructor(readonly errors: InvalidField[]) {
    super('validation_failed', 'The request is not valid');
  }
}
