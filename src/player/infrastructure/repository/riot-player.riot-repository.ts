import type { PlayedMatch } from '#player/domain/entity/player-match.entity';
import { RankedQueue } from '#player/domain/enum/ranked-queue.enum';
import { regionOf, RiotRegion } from '#player/domain/enum/riot-region.enum';
import {
  type FoundRiotAccount,
  type LeagueEntry,
  type MatchIdCriteria,
  type RiotPlayer,
  RiotPlayerRepository,
} from '#player/domain/repository/riot-player.repository';
import type { RiotId } from '#player/domain/value-object/riot-id.value-object';
import {
  riotAccountDtoSchema,
  riotLeagueSchema,
  riotMatchIdsSchema,
  riotMatchSchema,
  riotSummonerDtoSchema,
} from '#player/infrastructure/config/validation-schema/riot-player.schema';
import type { RiotLeagueEntryDto } from '#player/infrastructure/repository/riot-api/riot-api.types';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';
import { TtlCache } from '#shared/infrastructure/lib/ttl-cache';
import type { RiotWrapper } from '#shared/infrastructure/wrapper/riot-wrapper';

const LEAGUE_TTL_MS = 60_000;
const LEAGUE_CACHE_SIZE = 1_000;
// In the order they are listed. Any other queue is left out.
const QUEUES = [
  ['RANKED_SOLO_5x5', RankedQueue.Solo],
  ['RANKED_FLEX_SR', RankedQueue.Flex],
] as const;
const TIERS_WITHOUT_DIVISION = ['MASTER', 'GRANDMASTER', 'CHALLENGER'];

export class RiotPlayerRiotRepository extends RiotPlayerRepository {
  private readonly leagues = new TtlCache<LeagueEntry[]>(LEAGUE_TTL_MS, LEAGUE_CACHE_SIZE);

  constructor(private readonly riot: RiotWrapper) {
    super();
  }

  findAccount(
    { gameName, tagLine }: RiotId,
    platform: RiotPlayer['platform'],
  ): Promise<FoundRiotAccount | null> {
    const region = regionOf(platform);
    const route = '/riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}';
    return this.riot.get(
      {
        // account-v1 is not served from sea, and any region knows every account.
        host: region === RiotRegion.Sea ? RiotRegion.Asia : region,
        path: `/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
        route,
      },
      riotAccountDtoSchema,
    );
  }

  async existsOnPlatform({ puuid, platform }: RiotPlayer): Promise<boolean> {
    const summoner = await this.riot.get(
      {
        host: platform,
        path: `/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(puuid)}`,
        route: '/lol/summoner/v4/summoners/by-puuid/{puuid}',
      },
      riotSummonerDtoSchema,
    );
    return summoner !== null;
  }

  getLeague({ puuid, platform }: RiotPlayer): Promise<LeagueEntry[]> {
    return this.leagues.get(`${platform}:${puuid}`, async () => {
      const entries = await this.riot.get(
        {
          host: platform,
          path: `/lol/league/v4/entries/by-puuid/${encodeURIComponent(puuid)}`,
          route: '/lol/league/v4/entries/by-puuid/{puuid}',
        },
        riotLeagueSchema,
      );
      if (!entries) throw new RiotUnavailableException();
      return toLeague(entries);
    });
  }

  async getMatchIds(
    { puuid, platform }: RiotPlayer,
    { type, start, count }: MatchIdCriteria,
  ): Promise<string[]> {
    const query = new URLSearchParams({ type, start: String(start), count: String(count) });
    const ids = await this.riot.get(
      {
        host: regionOf(platform),
        path: `/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?${query.toString()}`,
        route: '/lol/match/v5/matches/by-puuid/{puuid}/ids',
      },
      riotMatchIdsSchema,
    );
    if (!ids) throw new RiotUnavailableException();
    return ids;
  }

  async getMatch({ puuid, platform }: RiotPlayer, matchId: string): Promise<PlayedMatch | null> {
    const match = await this.riot.get(
      {
        host: regionOf(platform),
        path: `/lol/match/v5/matches/${encodeURIComponent(matchId)}`,
        route: '/lol/match/v5/matches/{matchId}',
      },
      riotMatchSchema,
    );
    const player = match?.info.participants.find((participant) => participant.puuid === puuid);
    if (!match || !player) return null;

    const { gameDuration, gameStartTimestamp, gameEndTimestamp, queueId } = match.info;
    const { item0, item1, item2, item3, item4, item5, item6 } = player;
    return {
      id: matchId,
      championKey: player.championId,
      queueId,
      position: player.teamPosition || null,
      win: player.win,
      remake: player.gameEndedInEarlySurrender,
      kills: player.kills,
      deaths: player.deaths,
      assists: player.assists,
      minions: player.totalMinionsKilled + player.neutralMinionsKilled,
      itemIds: [item0, item1, item2, item3, item4, item5, item6].filter((item) => item !== 0),
      durationSeconds:
        gameEndTimestamp === undefined ? Math.round(gameDuration / 1000) : gameDuration,
      startedAt: new Date(gameStartTimestamp),
    };
  }
}

const toLeague = (entries: RiotLeagueEntryDto[]): LeagueEntry[] =>
  QUEUES.flatMap(([queueType, queue]) => {
    const entry = entries.find((candidate) => candidate.queueType === queueType);
    if (!entry?.tier) return [];
    const { tier, rank, leaguePoints, wins, losses } = entry;
    const division = TIERS_WITHOUT_DIVISION.includes(tier) ? null : (rank ?? null);
    return [{ queue, tier, division, points: leaguePoints, wins, losses }];
  });
