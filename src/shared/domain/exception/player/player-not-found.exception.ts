import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class PlayerNotFoundException extends NotFoundException {
  constructor() {
    super('player_not_found', 'There is no player with that Riot ID on that platform');
  }
}
