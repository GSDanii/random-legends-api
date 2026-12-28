import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { RiotAccountRepository } from '#player/domain/repository/riot-account.repository';
import { RiotAccountNotLinkedException } from '#shared/domain/exception/player/riot-account-not-linked.exception';

export class RiotAccountGetter {
  constructor(private readonly accounts: RiotAccountRepository) {}

  async get(userId: string): Promise<RiotAccount> {
    const account = await this.accounts.get(userId);
    if (!account) throw new RiotAccountNotLinkedException();
    return account;
  }
}
