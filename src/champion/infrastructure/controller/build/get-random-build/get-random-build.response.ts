import { ApiProperty } from '@nestjs/swagger';
import { LEGENDARY_ITEMS_PER_BUILD } from '#champion/domain/service/random-build-generator.service';
import { ChampionSummaryResponse } from '#champion/infrastructure/controller/champion/champion-summary.response';

export class BuildItemResponse {
  @ApiProperty({ type: 'integer' })
  declare readonly id: number;

  @ApiProperty()
  declare readonly name: string;

  @ApiProperty({ type: 'integer' })
  declare readonly gold: number;

  @ApiProperty({ format: 'uri' })
  declare readonly imageUrl: string;
}

export class RandomBuildResponse {
  @ApiProperty({ type: ChampionSummaryResponse })
  declare readonly champion: ChampionSummaryResponse;

  @ApiProperty({ type: BuildItemResponse })
  declare readonly boots: BuildItemResponse;

  @ApiProperty({
    type: [BuildItemResponse],
    minItems: LEGENDARY_ITEMS_PER_BUILD,
    maxItems: LEGENDARY_ITEMS_PER_BUILD,
  })
  declare readonly items: BuildItemResponse[];
}
