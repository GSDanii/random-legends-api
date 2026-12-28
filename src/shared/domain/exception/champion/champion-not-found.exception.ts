import { NotFoundException } from '#shared/domain/exception/not-found.exception';

export class ChampionNotFoundException extends NotFoundException {
  constructor() {
    super('champion_not_found', 'The champion does not exist');
  }
}
