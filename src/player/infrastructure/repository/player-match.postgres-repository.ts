import { type DataSource, In } from 'typeorm';
import { PlayerMatch } from '#player/domain/entity/player-match.entity';
import type { RiotAccount } from '#player/domain/entity/riot-account.entity';
import type { PlayerMatchRepository } from '#player/domain/repository/player-match.repository';

export class PlayerMatchPostgresRepository implements PlayerMatchRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findByIds({ userId, puuid }: RiotAccount, ids: readonly string[]): Promise<PlayerMatch[]> {
    return await this.dataSource
      .getRepository(PlayerMatch)
      .findBy({ userId, puuid, id: In([...ids]) });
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
