import { ApiProperty } from '@nestjs/swagger';
import { Highlight } from '#player/domain/enum/highlight.enum';

export class RiotIdResponse {
  @ApiProperty()
  declare readonly gameName: string;

  @ApiProperty()
  declare readonly tagLine: string;
}

export class MatchChampionResponse {
  @ApiProperty()
  declare readonly id: string;

  @ApiProperty()
  declare readonly name: string;

  @ApiProperty({ format: 'uri' })
  declare readonly imageUrl: string;
}

export class MatchItemResponse {
  @ApiProperty()
  declare readonly id: number;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'null when the catalogue does not keep the item, as with components and wards',
  })
  declare readonly name: string | null;

  @ApiProperty({
    type: String,
    format: 'uri',
    nullable: true,
  })
  declare readonly imageUrl: string | null;
}

export class MatchPictureResponse {
  @ApiProperty()
  declare readonly id: number;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'null when the catalogue does not know it',
  })
  declare readonly name: string | null;

  @ApiProperty({
    type: String,
    format: 'uri',
    nullable: true,
  })
  declare readonly imageUrl: string | null;
}

export class RunesSummaryResponse {
  @ApiProperty({ type: MatchPictureResponse })
  declare readonly keystone: MatchPictureResponse;

  @ApiProperty({
    type: MatchPictureResponse,
    description: 'The secondary rune tree',
  })
  declare readonly secondary: MatchPictureResponse;
}

export class LineupPlayerResponse {
  @ApiProperty({
    description:
      'The place in the match, from 1. In your own matches it leads to the player through the match',
  })
  declare readonly number: number;

  @ApiProperty({ description: 'Players with the same number are on the same team' })
  declare readonly team: number;

  @ApiProperty({
    type: RiotIdResponse,
    nullable: true,
    description: 'null for a bot or a player that the game hides',
  })
  declare readonly riotId: RiotIdResponse | null;

  @ApiProperty({
    type: MatchChampionResponse,
    nullable: true,
  })
  declare readonly champion: MatchChampionResponse | null;

  @ApiProperty({ description: 'Whose matches are being listed' })
  declare readonly isOwner: boolean;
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

  @ApiProperty({ type: [MatchItemResponse] })
  declare readonly items: MatchItemResponse[];

  @ApiProperty()
  declare readonly durationSeconds: number;

  @ApiProperty({ format: 'date-time' })
  declare readonly startedAt: string;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly level: number | null;

  @ApiProperty({ type: [MatchPictureResponse] })
  declare readonly spells: MatchPictureResponse[];

  @ApiProperty({
    type: RunesSummaryResponse,
    nullable: true,
  })
  declare readonly runes: RunesSummaryResponse | null;

  @ApiProperty({ description: 'Damage dealt to champions' })
  declare readonly damage: number;

  @ApiProperty({ description: 'Gold earned' })
  declare readonly gold: number;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly visionScore: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'From 2 for a double kill to 5 for a pentakill',
  })
  declare readonly largestMultiKill: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    minimum: 0,
    maximum: 1,
    description: 'Share of the kills of the team. null when the team killed nobody',
  })
  declare readonly killParticipation: number | null;

  @ApiProperty({
    enum: Highlight,
    isArray: true,
    description: 'What this player did better than everyone else in the match. Empty in a remake',
  })
  declare readonly highlights: Highlight[];

  @ApiProperty({ type: [LineupPlayerResponse] })
  declare readonly lineup: LineupPlayerResponse[];
}

export class MatchPageResponse {
  @ApiProperty({ type: [MatchResponse] })
  declare readonly items: MatchResponse[];

  @ApiProperty()
  declare readonly page: number;

  @ApiProperty()
  declare readonly pageSize: number;
}
