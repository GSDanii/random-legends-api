import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class UnknownItemException extends BadRequestException {
  constructor() {
    super('unknown_item', 'One of the items does not exist');
  }
}
