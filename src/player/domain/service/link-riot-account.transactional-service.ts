import type { RiotAccount } from '#player/domain/entity/riot-account.entity';

export abstract class LinkRiotAccountTransactionalService {
  abstract execute(account: RiotAccount): Promise<void>;
}
