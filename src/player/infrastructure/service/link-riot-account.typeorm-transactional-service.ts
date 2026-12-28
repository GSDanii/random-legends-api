import type { DataSource } from 'typeorm';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import { LinkRiotAccountTransactionalService } from '#player/domain/service/link-riot-account.transactional-service';

export class LinkRiotAccountTypeOrmTransactionalService extends LinkRiotAccountTransactionalService {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  execute({ userId, puuid, gameName, tagLine, platform, linkedAt }: RiotAccount): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      // One link at a time per user: there may be no row to lock yet.
      await manager.query(`SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, [userId]);
      // Another player: the old row goes, and its matches with it.
      await manager.query(`DELETE FROM riot_accounts WHERE user_id = $1 AND puuid <> $2`, [
        userId,
        puuid,
      ]);
      await manager.query(
        `INSERT INTO riot_accounts (user_id, puuid, game_name, tag_line, platform, linked_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (user_id) DO UPDATE
         SET game_name = $3, tag_line = $4, platform = $5, linked_at = $6`,
        [userId, puuid, gameName, tagLine, platform, linkedAt],
      );
    });
  }
}
