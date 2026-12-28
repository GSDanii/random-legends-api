import { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { RiotPlayerRepository } from '#player/domain/repository/riot-player.repository';
import type { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';
import { RiotId } from '#player/domain/value-object/riot-id.value-object';
import type { CommandHandler } from '#shared/domain/bus/command.handler';
import { PlayerNotFoundException } from '#shared/domain/exception/player/player-not-found.exception';
import type { LinkRiotAccountCommand } from './link-riot-account.command';

export class LinkRiotAccountHandler implements CommandHandler<LinkRiotAccountCommand> {
  constructor(
    private readonly players: RiotPlayerRepository,
    private readonly linkAccount: LinkRiotAccountTransactionalService,
  ) {}

  async handle({ userId, gameName, tagLine, platform }: LinkRiotAccountCommand): Promise<void> {
    const riotId = RiotId.create(gameName, tagLine);
    const found = await this.players.findAccount(riotId, platform);
    // The Riot ID is the same everywhere, but the player may not play on that platform.
    const exists = found && (await this.players.existsOnPlatform({ puuid: found.puuid, platform }));
    if (!found || !exists) throw new PlayerNotFoundException();

    await this.linkAccount.execute(
      RiotAccount.create({
        userId,
        puuid: found.puuid,
        gameName: found.gameName || riotId.gameName,
        tagLine: found.tagLine || riotId.tagLine,
        platform,
        now: new Date(),
      }),
    );
  }
}
