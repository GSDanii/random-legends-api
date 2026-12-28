import type { RiotPlatform } from '#player/domain/enum/riot-platform.enum';
import { Command } from '#shared/domain/bus/command';

export class LinkRiotAccountCommand extends Command {
  constructor(
    public readonly userId: string,
    public readonly gameName: string,
    public readonly tagLine: string,
    public readonly platform: RiotPlatform,
  ) {
    super();
  }
}
