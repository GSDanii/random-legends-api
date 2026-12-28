import { Champion } from '#champion/domain/entity/champion.entity';
import type {
  ChampionDetail,
  ChampionRepository,
} from '#champion/domain/repository/champion.repository';
import { ChampionNotFoundException } from '#shared/domain/exception/champion/champion-not-found.exception';

export class ChampionGetter {
  constructor(private readonly champions: ChampionRepository) {}

  async get(id: string): Promise<ChampionDetail> {
    const champion = Champion.isId(id) ? await this.champions.get(id) : null;
    if (!champion) throw new ChampionNotFoundException();
    return champion;
  }
}
