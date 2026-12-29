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

  @ApiProperty({
    format: 'uri',
    description: 'Square icon, 120 x 120',
  })
  declare readonly imageUrl: string;

  @ApiProperty({
    format: 'uri',
    description: 'Tall portrait, 308 x 560',
  })
  declare readonly portraitUrl: string;
}
