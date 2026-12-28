import type { PlayerMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';

export abstract class PlayerMatchRepository {
  /** The saved ones among those of the user's account. */
  abstract findByIds(account: RiotAccount, ids: readonly string[]): Promise<PlayerMatch[]>;
  /** Saving one that is already there changes nothing. */
  abstract save(match: PlayerMatch): Promise<void>;
}
