import { BadRequestException } from '#shared/domain/exception/bad-request.exception';

export class InvalidRiotIdException extends BadRequestException {
  constructor() {
    super(
      'invalid_riot_id',
      'A Riot ID is a name of 3 to 16 letters, digits or spaces and a tag of 3 to 5 letters or digits',
    );
  }
}
