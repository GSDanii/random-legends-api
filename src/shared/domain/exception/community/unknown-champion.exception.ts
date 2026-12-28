import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class UnknownChampionException extends BadRequestException {
  constructor() {
    super('unknown_champion', 'The champion does not exist');
  }
}
