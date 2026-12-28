import {
  type ChampionRotation,
  ChampionRotationRepository,
} from '#champion/domain/repository/champion-rotation.repository';
import { championRotationSchema } from '#champion/infrastructure/config/validation-schema/champion-rotation.schema';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';
import { TtlCache } from '#shared/infrastructure/lib/ttl-cache';
import type { RiotWrapper } from '#shared/infrastructure/wrapper/riot-wrapper';

// The clients do not choose a platform, as the rotation is not expected to differ between them.
const PLATFORM = 'euw1';
const ROUTE = '/lol/platform/v3/champion-rotations';
// It changes once a week.
const TTL_MS = 60 * 60 * 1000;

export class ChampionRotationRiotRepository extends ChampionRotationRepository {
  private readonly cache = new TtlCache<ChampionRotation>(TTL_MS, 1);

  constructor(private readonly riot: RiotWrapper) {
    super();
  }

  getCurrent(): Promise<ChampionRotation> {
    return this.cache.get(PLATFORM, () => this.download());
  }

  private async download(): Promise<ChampionRotation> {
    const rotation = await this.riot.get(
      { host: PLATFORM, path: ROUTE, route: ROUTE },
      championRotationSchema,
    );
    if (!rotation) throw new RiotUnavailableException();
    return { championKeys: rotation.sr, newPlayerChampionKeys: rotation.newplayer };
  }
}
