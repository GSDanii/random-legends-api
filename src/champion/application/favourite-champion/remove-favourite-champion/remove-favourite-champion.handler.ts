import { Champion } from '#champion/domain/entity/champion.entity';
import type { FavouriteChampionRepository } from '#champion/domain/repository/favourite-champion.repository';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import type { RemoveFavouriteChampionCommand } from './remove-favourite-champion.command';

export class RemoveFavouriteChampionHandler implements CommandHandler<RemoveFavouriteChampionCommand> {
  constructor(private readonly favourites: FavouriteChampionRepository) {}

  async handle({ userId, championId }: RemoveFavouriteChampionCommand): Promise<void> {
    // Something that cannot be an id is not a favourite either.
    if (Champion.isId(championId)) await this.favourites.delete(userId, championId);
  }
}
