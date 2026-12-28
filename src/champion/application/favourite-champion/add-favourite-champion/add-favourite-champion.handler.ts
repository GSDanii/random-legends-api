import { Champion } from '#champion/domain/entity/champion.entity';
import { FavouriteChampion } from '#champion/domain/entity/favourite-champion.entity';
import type { ChampionRepository } from '#champion/domain/repository/champion.repository';
import type { FavouriteChampionRepository } from '#champion/domain/repository/favourite-champion.repository';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { ChampionNotFoundException } from '#shared/domain/exception/champion/champion-not-found.exception';
import type { AddFavouriteChampionCommand } from './add-favourite-champion.command';

export class AddFavouriteChampionHandler implements CommandHandler<AddFavouriteChampionCommand> {
  constructor(
    private readonly champions: ChampionRepository,
    private readonly favourites: FavouriteChampionRepository,
  ) {}

  async handle({ userId, championId }: AddFavouriteChampionCommand): Promise<void> {
    // Champions are never removed, so one that exists now still exists when saving.
    const exists = Champion.isId(championId) && (await this.champions.existsById(championId));
    if (!exists) throw new ChampionNotFoundException();
    await this.favourites.save(FavouriteChampion.create(userId, championId, new Date()));
  }
}
