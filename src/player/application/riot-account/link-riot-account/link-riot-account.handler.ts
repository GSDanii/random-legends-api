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
    const riotAccount = await this.players.getAccountByRiotId(riotId, platform);
    const isOnPlatform =
      riotAccount && (await this.players.existsOnPlatform({ puuid: riotAccount.puuid, platform }));
    if (!riotAccount || !isOnPlatform) throw new PlayerNotFoundException();

    await this.linkAccount.execute(
      RiotAccount.create({
        userId,
        puuid: riotAccount.puuid,
        gameName: riotAccount.gameName || riotId.gameName,
        tagLine: riotAccount.tagLine || riotId.tagLine,
        platform,
        now: new Date(),
      }),
    );
  }
}
