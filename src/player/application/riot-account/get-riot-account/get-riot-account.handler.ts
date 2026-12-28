import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { RiotAccountGetter } from '#player/domain/service/riot-account-getter.service';
import type { QueryHandler } from '#shared/domain/bus/query.handler';
import type { GetRiotAccountQuery } from './get-riot-account.query';

export type RiotAccountView = Pick<RiotAccount, 'gameName' | 'tagLine' | 'platform' | 'linkedAt'>;

export class GetRiotAccountHandler implements QueryHandler<GetRiotAccountQuery, RiotAccountView> {
  constructor(private readonly accounts: RiotAccountGetter) {}

  async handle({ userId }: GetRiotAccountQuery): Promise<RiotAccountView> {
    const { gameName, tagLine, platform, linkedAt } = await this.accounts.get(userId);
    return { gameName, tagLine, platform, linkedAt };
  }
}
