import type { PlayerMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';

export abstract class PlayerMatchRepository {
  abstract getByIds(account: RiotAccount, ids: readonly string[]): Promise<PlayerMatch[]>;
  abstract save(match: PlayerMatch): Promise<void>;
}
