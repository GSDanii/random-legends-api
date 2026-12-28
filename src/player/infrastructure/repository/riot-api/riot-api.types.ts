/** account-v1. Riot leaves the names out when the account has none. */
export interface RiotAccountDto {
  puuid: string;
  gameName?: string;
  tagLine?: string;
}

/** summoner-v4. Only asked to know that the player exists on the platform. */
export interface RiotSummonerDto {
  puuid: string;
}

/** league-v4, one per queue. */
export interface RiotLeagueEntryDto {
  queueType: string;
  /** Missing in queues without tiers. */
  tier?: string;
  rank?: string;
  leaguePoints: number;
  wins: number;
  losses: number;
}

/** match-v5. */
export interface RiotMatchDto {
  metadata: { matchId: string };
  info: RiotMatchInfoDto;
}

export interface RiotMatchInfoDto {
  /** Seconds, or milliseconds in old matches, which have no gameEndTimestamp. */
  gameDuration: number;
  gameStartTimestamp: number;
  gameEndTimestamp?: number;
  queueId: number;
  participants: RiotParticipantDto[];
}

export interface RiotParticipantDto {
  puuid: string;
  championId: number;
  /** Empty in modes without lanes. */
  teamPosition: string;
  win: boolean;
  gameEndedInEarlySurrender: boolean;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  /** Zero is an empty slot. */
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
}
