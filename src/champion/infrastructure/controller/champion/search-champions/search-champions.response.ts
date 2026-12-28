import { ApiProperty } from '@nestjs/swagger';
import { ChampionSummaryResponse } from '#champion/infrastructure/controller/champion/champion-summary.response';

export class ChampionPageResponse {
  @ApiProperty({ type: [ChampionSummaryResponse] })
  declare readonly items: ChampionSummaryResponse[];

  @ApiProperty({ type: 'integer' })
  declare readonly page: number;

  @ApiProperty({ type: 'integer' })
  declare readonly pageSize: number;

  @ApiProperty({ type: 'integer' })
  declare readonly total: number;
}
