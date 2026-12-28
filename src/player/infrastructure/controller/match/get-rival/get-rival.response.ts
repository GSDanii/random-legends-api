import { ApiProperty } from '@nestjs/swagger';
import { LeagueEntryResponse } from '#player/infrastructure/controller/league/get-league/get-league.response';
import { RiotIdResponse } from '#player/infrastructure/controller/match/get-match/get-match.response';

export class RivalResponse {
  @ApiProperty({ type: RiotIdResponse })
  declare readonly riotId: RiotIdResponse;

  @ApiProperty({ type: [LeagueEntryResponse] })
  declare readonly league: LeagueEntryResponse[];
}
