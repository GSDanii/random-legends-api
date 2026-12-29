import { RankedQueue } from '#player/domain/enum/ranked-queue.enum';
import { regionOf, RiotRegion } from '#player/domain/enum/riot-region.enum';
import type {
  FoundRiotAccount,
  LeagueEntry,
  MatchIdCriteria,
  RiotPlayer,
  RiotPlayerRepository,
} from '#player/domain/repository/riot-player.repository';
import {
  CUSTOM_QUEUE_ID,
  FinishedMatch,
  type MatchParticipant,
  type MatchRunes,
  type MatchTeam,
  type RuneTree,
} from '#player/domain/value-object/finished-match.value-object';
import type { RiotId } from '#player/domain/value-object/riot-id.value-object';
import {
  riotAccountDtoSchema,
  riotLeagueSchema,
  riotMatchIdsSchema,
  riotMatchSchema,
  riotSummonerDtoSchema,
} from '#player/infrastructure/config/validation-schema/riot-player.schema';
import type {
  RiotLeagueEntryDto,
  RiotMatchInfoDto,
  RiotParticipantDto,
  RiotPerksDto,
  RiotPerkStyleDto,
  RiotTeamDto,
} from '#player/infrastructure/repository/riot-api/riot-api.types';
import { RiotUnavailableException } from '#shared/domain/exception/riot/riot-unavailable.exception';
import { TtlCache } from '#shared/infrastructure/lib/ttl-cache';
import type { RiotWrapper } from '#shared/infrastructure/wrapper/riot-wrapper';

const LEAGUE_TTL_MS = 60_000;
const LEAGUE_CACHE_SIZE = 1_000;
const MATCH_TTL_MS = 60 * 60_000;
const MATCH_CACHE_SIZE = 500;
const BOT_PUUID = 'BOT';
const CUSTOM_GAME_TYPE = 'CUSTOM_GAME';
const QUEUES = [
  ['RANKED_SOLO_5x5', RankedQueue.Solo],
  ['RANKED_FLEX_SR', RankedQueue.Flex],
] as const;
const TIERS_WITHOUT_DIVISION = ['MASTER', 'GRANDMASTER', 'CHALLENGER'];

export class RiotPlayerRiotRepository implements RiotPlayerRepository {
  private readonly leagues = new TtlCache<LeagueEntry[]>(LEAGUE_TTL_MS, LEAGUE_CACHE_SIZE);
  private readonly finishedMatches = new TtlCache<FinishedMatch | null>(
    MATCH_TTL_MS,
    MATCH_CACHE_SIZE,
  );

  constructor(private readonly riot: RiotWrapper) {}

  async getAccountByRiotId(
    { gameName, tagLine }: RiotId,
    platform: RiotPlayer['platform'],
  ): Promise<FoundRiotAccount | null> {
    const region = regionOf(platform);
    const route = '/riot/account/v1/accounts/by-riot-id/{gameName}/{tagLine}';
    return await this.riot.get(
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

  async getLeague({ puuid, platform }: RiotPlayer): Promise<LeagueEntry[]> {
    return await this.leagues.getOrLoad(`${platform}:${puuid}`, async () => {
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
    const query = new URLSearchParams({
      type,
      start: String(start),
      count: String(count),
    });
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

  async getFinishedMatch(
    { platform }: Pick<RiotPlayer, 'platform'>,
    matchId: string,
  ): Promise<FinishedMatch | null> {
    const key = `${regionOf(platform)}:${matchId}`;
    const match = await this.finishedMatches.getOrLoad(
      key,
      async () => await this.download(platform, matchId),
    );
    // Riot may list a match before it can serve it, so its absence is not kept.
    if (!match) this.finishedMatches.delete(key);
    return match;
  }

  private async download(
    platform: RiotPlayer['platform'],
    matchId: string,
  ): Promise<FinishedMatch | null> {
    const match = await this.riot.get(
      {
        host: regionOf(platform),
        path: `/lol/match/v5/matches/${encodeURIComponent(matchId)}`,
        route: '/lol/match/v5/matches/{matchId}',
      },
      riotMatchSchema,
    );
    return match && toFinishedMatch(matchId, match.info);
  }
}

const toFinishedMatch = (id: string, info: RiotMatchInfoDto): FinishedMatch => {
  const { gameDuration, gameStartTimestamp, gameEndTimestamp, queueId, participants } = info;
  return FinishedMatch.create({
    id,
    // Custom games may come with a queue of their own instead of 0.
    queueId: info.gameType === CUSTOM_GAME_TYPE ? CUSTOM_QUEUE_ID : queueId,
    durationSeconds:
      gameEndTimestamp === undefined ? Math.round(gameDuration / 1000) : gameDuration,
    startedAt: new Date(gameStartTimestamp),
    participants: participants.map((participant, index) => toParticipant(participant, index + 1)),
    teams: info.teams ? toTeams(info.teams) : null,
  });
};

const toParticipant = (player: RiotParticipantDto, number: number): MatchParticipant => {
  const { item0, item1, item2, item3, item4, item5, item6, roleBoundItem = 0 } = player;
  const { riotIdGameName: gameName, riotIdTagline: tagLine } = player;
  return {
    number,
    puuid: player.puuid,
    // Arena has more than two teams.
    team: player.playerSubteamId || player.teamId,
    riotId: gameName && tagLine && player.puuid !== BOT_PUUID ? { gameName, tagLine } : null,
    championKey: player.championId,
    position: player.teamPosition || null,
    win: player.win,
    remake: player.gameEndedInEarlySurrender,
    kills: player.kills,
    deaths: player.deaths,
    assists: player.assists,
    minions: player.totalMinionsKilled + player.neutralMinionsKilled,
    damage: player.totalDamageDealtToChampions,
    gold: player.goldEarned,
    itemIds: [item0, item1, item2, item3, item4, item5, roleBoundItem, item6].filter(
      (item) => item !== 0,
    ),
    spellIds: [player.summoner1Id, player.summoner2Id]
      .map((spell) => spell ?? 0)
      .filter((spell) => spell !== 0),
    runes: toRunes(player.perks),
    level: player.champLevel ?? null,
    largestMultiKill: player.largestMultiKill ?? null,
    visionScore: player.visionScore ?? null,
    wardsPlaced: player.wardsPlaced ?? null,
    wardsKilled: player.wardsKilled ?? null,
    controlWards: player.detectorWardsPlaced ?? null,
    damageTaken: player.totalDamageTaken ?? null,
  };
};

const toRuneTree = (tree: RiotPerkStyleDto | undefined): RuneTree | null => {
  const style = tree?.style;
  const selections = tree?.selections?.map(({ perk }) => perk ?? 0) ?? [];
  if (!style || selections.length === 0 || selections.includes(0)) return null;
  return { style, selections };
};

const toRunes = (perks: RiotPerksDto | null | undefined): MatchRunes | null => {
  const tree = (description: string) =>
    toRuneTree(perks?.styles?.find((style) => style.description === description));
  const primary = tree('primaryStyle');
  const secondary = tree('subStyle');
  return primary && secondary ? { primary, secondary } : null;
};

// A team that lacks what every match has would be shown with made up zeros, so none is.
const toTeams = (teams: RiotTeamDto[]): MatchTeam[] | null => {
  const found = teams.map(toTeam).filter((team) => team !== null);
  return found.length === teams.length ? found : null;
};

const toTeam = ({ teamId, objectives, bans }: RiotTeamDto): MatchTeam | null => {
  const team = teamId ?? null;
  const towers = objectives?.tower?.kills ?? null;
  const dragons = objectives?.dragon?.kills ?? null;
  const barons = objectives?.baron?.kills ?? null;
  const heralds = objectives?.riftHerald?.kills ?? null;
  if (team === null || towers === null || dragons === null || barons === null || heralds === null) {
    return null;
  }
  return {
    team,
    objectives: {
      towers,
      dragons,
      barons,
      heralds,
      voidgrubs: objectives?.horde?.kills ?? null,
      atakhan: objectives?.atakhan?.kills ?? null,
    },
    banKeys: (bans ?? []).map(({ championId }) => championId ?? 0).filter((key) => key > 0),
  };
};

const toLeague = (entries: RiotLeagueEntryDto[]): LeagueEntry[] =>
  QUEUES.flatMap(([queueType, queue]) => {
    const entry = entries.find((candidate) => candidate.queueType === queueType);
    if (!entry?.tier) return [];
    const { tier, rank, leaguePoints, wins, losses } = entry;
    const division = TIERS_WITHOUT_DIVISION.includes(tier) ? null : (rank ?? null);
    return [{ queue, tier, division, points: leaguePoints, wins, losses }];
  });
