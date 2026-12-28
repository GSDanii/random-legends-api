import type { RiotAccount } from '#player/domain/entity/riot-account.entity';

export abstract class LinkRiotAccountTransactionalService {
  /**
   * Replaces the account of the user in one transaction. The matches stay only if the player is
   * the same.
   */
  abstract execute(account: RiotAccount): Promise<void>;
}
