import Joi from 'joi';
import type {
  RiotAccountDto,
  RiotLeagueEntryDto,
  RiotMatchDto,
  RiotMatchInfoDto,
  RiotObjectiveDto,
  RiotObjectivesDto,
  RiotParticipantDto,
  RiotPerksDto,
  RiotPerkStyleDto,
  RiotSummonerDto,
  RiotTeamDto,
} from '#player/infrastructure/repository/riot-api/riot-api.types';

const options: Joi.ValidationOptions = {
  presence: 'required',
  convert: false,
};

const text = () => Joi.string();
const count = () => Joi.number().integer();

export const riotAccountDtoSchema = Joi.object<RiotAccountDto, true>({
  puuid: text(),
  gameName: text().allow('').optional(),
  tagLine: text().allow('').optional(),
})
  .unknown()
  .prefs(options);

export const riotSummonerDtoSchema = Joi.object<RiotSummonerDto, true>({ puuid: text() })
  .unknown()
  .prefs(options);

export const riotLeagueSchema = Joi.array<RiotLeagueEntryDto[]>()
  .items(
    Joi.object<RiotLeagueEntryDto, true>({
      queueType: text(),
      tier: text().optional(),
      rank: text().optional(),
      leaguePoints: count(),
      wins: count(),
      losses: count(),
    }).unknown(),
  )
  .prefs(options);

export const riotMatchIdsSchema = Joi.array<string[]>().items(text()).prefs(options);

// Fields that only add detail: Riot leaving one out, or sending null, does not break the match.
const extra = <T extends Joi.AnySchema>(schema: T): T => schema.optional().allow(null);

const perks = Joi.object<RiotPerksDto, true>({
  styles: extra(
    Joi.array().items(
      Joi.object<RiotPerkStyleDto, true>({
        description: extra(text().allow('')),
        style: extra(count()),
        selections: extra(Joi.array().items(Joi.object({ perk: extra(count()) }).unknown())),
      }).unknown(),
    ),
  ),
}).unknown();

const objective = () =>
  extra(Joi.object<RiotObjectiveDto, true>({ kills: extra(count()) }).unknown());

const team = Joi.object<RiotTeamDto, true>({
  teamId: extra(count()),
  objectives: extra(
    Joi.object<RiotObjectivesDto, true>({
      tower: objective(),
      dragon: objective(),
      baron: objective(),
      riftHerald: objective(),
      horde: objective(),
      atakhan: objective(),
    }).unknown(),
  ),
  bans: extra(Joi.array().items(Joi.object({ championId: extra(count()) }).unknown())),
}).unknown();

const participant = Joi.object<RiotParticipantDto, true>({
  puuid: text(),
  championId: count(),
  teamPosition: text().allow(''),
  win: Joi.boolean(),
  gameEndedInEarlySurrender: Joi.boolean(),
  kills: count(),
  deaths: count(),
  assists: count(),
  totalMinionsKilled: count(),
  neutralMinionsKilled: count(),
  totalDamageDealtToChampions: count(),
  goldEarned: count(),
  item0: count(),
  item1: count(),
  item2: count(),
  item3: count(),
  item4: count(),
  item5: count(),
  item6: count(),
  roleBoundItem: count().optional(),
  teamId: count(),
  playerSubteamId: count().optional(),
  riotIdGameName: text().allow('').optional(),
  riotIdTagline: text().allow('').optional(),
  champLevel: extra(count()),
  summoner1Id: extra(count()),
  summoner2Id: extra(count()),
  perks: extra(perks),
  largestMultiKill: extra(count()),
  visionScore: extra(count()),
  wardsPlaced: extra(count()),
  wardsKilled: extra(count()),
  detectorWardsPlaced: extra(count()),
  totalDamageTaken: extra(count()),
}).unknown();

export const riotMatchSchema = Joi.object<RiotMatchDto, true>({
  metadata: Joi.object<RiotMatchDto['metadata'], true>({ matchId: text() }).unknown(),
  info: Joi.object<RiotMatchInfoDto, true>({
    gameDuration: count(),
    gameStartTimestamp: count(),
    gameEndTimestamp: count().optional(),
    queueId: count(),
    gameType: text().allow('').optional(),
    participants: Joi.array().items(participant),
    teams: extra(Joi.array().items(team)),
  }).unknown(),
})
  .unknown()
  .prefs(options);
