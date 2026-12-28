import { Command } from '#shared/domain/bus/command';

export class RemoveFavouriteChampionCommand extends Command {
  constructor(
    public readonly userId: string,
    public readonly championId: string,
  ) {
    super();
  }
}
