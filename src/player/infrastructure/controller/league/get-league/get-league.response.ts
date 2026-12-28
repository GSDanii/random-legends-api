import { ApiProperty } from '@nestjs/swagger';
import { RankedQueue } from '#player/domain/enum/ranked-queue.enum';

export class LeagueEntryResponse {
  @ApiProperty({ enum: RankedQueue })
  declare readonly queue: RankedQueue;

  @ApiProperty({ example: 'GOLD' })
  declare readonly tier: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'II',
  })
  declare readonly division: string | null;

  @ApiProperty()
  declare readonly points: number;

  @ApiProperty()
  declare readonly wins: number;

  @ApiProperty()
  declare readonly losses: number;
}

export class LeagueResponse {
  @ApiProperty({ type: [LeagueEntryResponse] })
  declare readonly items: LeagueEntryResponse[];
}
