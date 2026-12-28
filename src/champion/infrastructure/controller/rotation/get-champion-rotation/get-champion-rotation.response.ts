import { ApiProperty } from '@nestjs/swagger';
import { ChampionSummaryResponse } from '#champion/infrastructure/controller/champion/champion-summary.response';

export class ChampionRotationResponse {
  @ApiProperty({ type: [ChampionSummaryResponse] })
  declare readonly champions: ChampionSummaryResponse[];

  @ApiProperty({ type: [ChampionSummaryResponse] })
  declare readonly newPlayerChampions: ChampionSummaryResponse[];
}
