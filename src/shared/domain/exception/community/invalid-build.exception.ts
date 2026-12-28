import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidBuildException extends BadRequestException {
  constructor() {
    super('invalid_build', 'A build needs 1 to 6 different items');
  }
}
