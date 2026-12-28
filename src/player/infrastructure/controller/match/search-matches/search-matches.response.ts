import { ApiProperty } from '@nestjs/swagger';

export class MatchChampionResponse {
  @ApiProperty()
  declare readonly id: string;

  @ApiProperty()
  declare readonly name: string;

  @ApiProperty({ format: 'uri' })
  declare readonly imageUrl: string;
}

export class MatchResponse {
  @ApiProperty({ example: 'EUW1_7000000000' })
  declare readonly id: string;

  @ApiProperty({
    type: MatchChampionResponse,
    nullable: true,
  })
  declare readonly champion: MatchChampionResponse | null;

  @ApiProperty()
  declare readonly queueId: number;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'MIDDLE',
  })
  declare readonly position: string | null;

  @ApiProperty()
  declare readonly win: boolean;

  @ApiProperty()
  declare readonly remake: boolean;

  @ApiProperty()
  declare readonly kills: number;

  @ApiProperty()
  declare readonly deaths: number;

  @ApiProperty()
  declare readonly assists: number;

  @ApiProperty()
  declare readonly minions: number;

  @ApiProperty({ type: [Number] })
  declare readonly itemIds: number[];

  @ApiProperty()
  declare readonly durationSeconds: number;

  @ApiProperty({ format: 'date-time' })
  declare readonly startedAt: string;
}

export class MatchPageResponse {
  @ApiProperty({ type: [MatchResponse] })
  declare readonly items: MatchResponse[];

  @ApiProperty()
  declare readonly page: number;

  @ApiProperty()
  declare readonly pageSize: number;
}
