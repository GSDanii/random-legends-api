import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class MatchNotFoundException extends NotFoundException {
  constructor() {
    super('match_not_found', 'You have no such match');
  }
}
