import Joi from 'joi';
import type {
  RiotAccountDto,
  RiotLeagueEntryDto,
  RiotMatchDto,
  RiotMatchInfoDto,
  RiotParticipantDto,
  RiotSummonerDto,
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
  }).unknown(),
})
  .unknown()
  .prefs(options);
