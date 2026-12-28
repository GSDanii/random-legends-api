import { ApiProperty } from '@nestjs/swagger';
import { ChampionSummaryResponse } from '#champion/infrastructure/controller/champion/champion-summary.response';

export class ChampionSkinResponse {
  @ApiProperty({ type: 'integer' })
  declare readonly num: number;

  @ApiProperty()
  declare readonly name: string;

  @ApiProperty({ format: 'uri' })
  declare readonly splashUrl: string;
}

export class ChampionResponse extends ChampionSummaryResponse {
  @ApiProperty()
  declare readonly lore: string;

  @ApiProperty()
  declare readonly resource: string;

  @ApiProperty({ type: 'integer' })
  declare readonly difficulty: number;

  @ApiProperty({ type: [String] })
  declare readonly allyTips: string[];

  @ApiProperty({ type: [String] })
  declare readonly enemyTips: string[];

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'number' },
  })
  declare readonly stats: Record<string, number>;

  @ApiProperty({ type: [ChampionSkinResponse] })
  declare readonly skins: ChampionSkinResponse[];
}
