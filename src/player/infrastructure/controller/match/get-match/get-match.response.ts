import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  MatchChampionResponse,
  MatchItemResponse,
  MatchPictureResponse,
  RiotIdResponse,
} from '#player/infrastructure/controller/match/search-matches/search-matches.response';

export class RuneTreeResponse {
  @ApiProperty({ type: MatchPictureResponse })
  declare readonly style: MatchPictureResponse;

  @ApiProperty({ type: [MatchPictureResponse] })
  declare readonly selections: MatchPictureResponse[];
}

export class RunesResponse {
  @ApiProperty({
    type: RuneTreeResponse,
    description: 'Its first rune is the keystone',
  })
  declare readonly primary: RuneTreeResponse;

  @ApiProperty({ type: RuneTreeResponse })
  declare readonly secondary: RuneTreeResponse;
}

export class ObjectivesResponse {
  @ApiProperty()
  declare readonly towers: number;

  @ApiProperty()
  declare readonly dragons: number;

  @ApiProperty()
  declare readonly barons: number;

  @ApiProperty()
  declare readonly heralds: number;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly voidgrubs: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly atakhan: number | null;
}

export class TeamResponse {
  @ApiProperty({ description: 'The team of its participants' })
  declare readonly team: number;

  @ApiProperty({ type: ObjectivesResponse })
  declare readonly objectives: ObjectivesResponse;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'object',
      nullable: true,
      allOf: [{ $ref: getSchemaPath(MatchChampionResponse) }],
    },
    description: 'An entry is null when the catalogue does not know the champion',
  })
  declare readonly bans: (MatchChampionResponse | null)[];
}

export class ParticipantResponse {
  @ApiProperty({ description: 'The place in the match, from 1. It leads to the player' })
  declare readonly number: number;

  @ApiProperty({ description: 'Players with the same number are on the same team' })
  declare readonly team: number;

  @ApiProperty({
    type: RiotIdResponse,
    nullable: true,
    description: 'null for a bot or a player that the game hides',
  })
  declare readonly riotId: RiotIdResponse | null;

  @ApiProperty()
  declare readonly isYou: boolean;

  @ApiProperty({
    type: MatchChampionResponse,
    nullable: true,
  })
  declare readonly champion: MatchChampionResponse | null;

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

  @ApiProperty({ description: 'Damage dealt to champions' })
  declare readonly damage: number;

  @ApiProperty({ description: 'Gold earned' })
  declare readonly gold: number;

  @ApiProperty({ type: [MatchItemResponse] })
  declare readonly items: MatchItemResponse[];

  @ApiProperty({ type: [MatchPictureResponse] })
  declare readonly spells: MatchPictureResponse[];

  @ApiProperty({
    type: RunesResponse,
    nullable: true,
  })
  declare readonly runes: RunesResponse | null;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly level: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly visionScore: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly wardsPlaced: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly wardsKilled: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Control wards placed',
  })
  declare readonly controlWards: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
  })
  declare readonly damageTaken: number | null;

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'From 2 for a double kill to 5 for a pentakill',
  })
  declare readonly largestMultiKill: number | null;
}

export class MatchDetailResponse {
  @ApiProperty({ example: 'EUW1_7000000000' })
  declare readonly id: string;

  @ApiProperty()
  declare readonly queueId: number;

  @ApiProperty()
  declare readonly durationSeconds: number;

  @ApiProperty({ format: 'date-time' })
  declare readonly startedAt: string;

  @ApiProperty({ type: [ParticipantResponse] })
  declare readonly participants: ParticipantResponse[];

  @ApiProperty({
    type: [TeamResponse],
    nullable: true,
    description: 'null when Riot does not describe the teams of the players, as in Arena',
  })
  declare readonly teams: TeamResponse[] | null;
}
