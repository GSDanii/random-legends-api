export interface RiotAccountDto {
  puuid: string;
  gameName?: string;
  tagLine?: string;
}

export interface RiotSummonerDto {
  puuid: string;
}

export interface RiotLeagueEntryDto {
  queueType: string;
  tier?: string;
  rank?: string;
  leaguePoints: number;
  wins: number;
  losses: number;
}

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
  gameType?: string;
  participants: RiotParticipantDto[];
}

export interface RiotParticipantDto {
  puuid: string;
  championId: number;
  teamPosition: string;
  win: boolean;
  gameEndedInEarlySurrender: boolean;
  kills: number;
  deaths: number;
  assists: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;
  totalDamageDealtToChampions: number;
  goldEarned: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  /** The slot of the role quest: the boots of a bot laner. Missing in old matches. */
  roleBoundItem?: number;
  teamId: number;
  /** Only above 0 in Arena. */
  playerSubteamId?: number;
  /** Missing or empty when the game hides the player. */
  riotIdGameName?: string;
  riotIdTagline?: string;
}
