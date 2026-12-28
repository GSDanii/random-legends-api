import type { CommandHandler } from '#/building-blocks/application/command-handler';
import { isChampionId } from '#/modules/champions/domain/champion';
import type { FavouriteRepository } from '#/modules/champions/application/ports/favourite.repository';

export interface RemoveFavouriteCommand {
  readonly userId: string;
  readonly championId: string;
}

export class RemoveFavouriteHandler implements CommandHandler<RemoveFavouriteCommand, void> {
  constructor(private readonly favourites: FavouriteRepository) {}

  async execute({ userId, championId }: RemoveFavouriteCommand): Promise<void> {
    // Something that cannot be an id is not a favourite either.
    if (isChampionId(championId)) await this.favourites.remove(userId, championId);
  }
}
