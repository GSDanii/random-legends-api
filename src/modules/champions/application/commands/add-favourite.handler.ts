import type { Clock } from '../../../../building-blocks/application/clock';
import type { CommandHandler } from '../../../../building-blocks/application/command-handler';
import type { AppError } from '../../../../building-blocks/domain/app-error';
import { err, type Result } from '../../../../building-blocks/domain/result';
import { isChampionId } from '../../domain/champion';
import { championNotFound } from '../../domain/errors';
import type { FavouriteRepository } from '../ports/favourite.repository';

export interface AddFavouriteCommand {
  readonly userId: string;
  readonly championId: string;
}

export class AddFavouriteHandler implements CommandHandler<
  AddFavouriteCommand,
  Result<void, AppError>
> {
  constructor(
    private readonly favourites: FavouriteRepository,
    private readonly clock: Clock,
  ) {}

  async execute({ userId, championId }: AddFavouriteCommand): Promise<Result<void, AppError>> {
    if (!isChampionId(championId)) return err(championNotFound);
    return this.favourites.add({ userId, championId, createdAt: this.clock.now() });
  }
}
