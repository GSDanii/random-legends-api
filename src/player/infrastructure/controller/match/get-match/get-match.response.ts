import { ApiProperty } from '@nestjs/swagger';
import {
  MatchChampionResponse,
  MatchItemResponse,
} from '#player/infrastructure/controller/match/search-matches/search-matches.response';

export class RiotIdResponse {
  @ApiProperty()
  declare readonly gameName: string;

  @ApiProperty()
  declare readonly tagLine: string;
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
}
