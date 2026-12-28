import type { Clock } from '#/building-blocks/application/clock';
import type { CommandHandler } from '#/building-blocks/application/command-handler';
import { isChampionId } from '#/modules/champions/domain/champion';
import { ChampionNotFoundError } from '#/modules/champions/domain/errors';
import type { FavouriteRepository } from '#/modules/champions/application/ports/favourite.repository';

export interface AddFavouriteCommand {
  readonly userId: string;
  readonly championId: string;
}

export class AddFavouriteHandler implements CommandHandler<AddFavouriteCommand, void> {
  constructor(
    private readonly favourites: FavouriteRepository,
    private readonly clock: Clock,
  ) {}

  async execute({ userId, championId }: AddFavouriteCommand): Promise<void> {
    if (!isChampionId(championId)) throw new ChampionNotFoundError();
    await this.favourites.add({ userId, championId, createdAt: this.clock.now() });
  }
}
