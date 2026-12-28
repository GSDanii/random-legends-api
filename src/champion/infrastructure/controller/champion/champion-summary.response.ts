import { ApiProperty } from '@nestjs/swagger';

export class ChampionSummaryResponse {
  @ApiProperty()
  declare readonly id: string;

  @ApiProperty()
  declare readonly name: string;

  @ApiProperty()
  declare readonly title: string;

  @ApiProperty({ type: [String] })
  declare readonly tags: string[];

  @ApiProperty({ format: 'uri' })
  declare readonly imageUrl: string;
}
