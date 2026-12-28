import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class ParticipantNotFoundException extends NotFoundException {
  constructor() {
    super('participant_not_found', 'The match has no such player, or the game hides who it is');
  }
}
