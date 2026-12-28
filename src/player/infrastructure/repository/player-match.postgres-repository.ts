import { type DataSource, In } from 'typeorm';
import { PlayerMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';

export class PlayerMatchPostgresRepository extends PlayerMatchRepository {
  constructor(private readonly dataSource: DataSource) {
    super();
  }

  findByIds({ userId, puuid }: RiotAccount, ids: readonly string[]): Promise<PlayerMatch[]> {
    return this.dataSource.getRepository(PlayerMatch).findBy({ userId, puuid, id: In([...ids]) });
  }

  async save(match: PlayerMatch): Promise<void> {
    await this.dataSource
      .getRepository(PlayerMatch)
      .createQueryBuilder()
      .insert()
      .values(match)
      .orIgnore()
      .execute();
  }
}
