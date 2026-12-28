import { type DataSource, Not } from 'typeorm';
import { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';

export class LinkRiotAccountTypeOrmTransactionalService implements LinkRiotAccountTransactionalService {
  constructor(private readonly dataSource: DataSource) {}

  async execute(account: RiotAccount): Promise<void> {
    const { userId, puuid } = account;
    return await this.dataSource.transaction(async (manager) => {
      // One link at a time per user: there may be no row to lock yet.
      await manager.query(`SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, [userId]);
      const accounts = manager.getRepository(RiotAccount);
      await accounts.delete({ userId, puuid: Not(puuid) });
      await accounts.upsert(account, ['userId']);
    });
  }
}
