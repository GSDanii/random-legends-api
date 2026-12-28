import { ApiPropertyOptional } from '@nestjs/swagger';
import { MatchType } from '#player/domain/enum/match-type.enum';

export class SearchMatchesRequest {
  @ApiPropertyOptional({
    enum: MatchType,
    default: MatchType.Ranked,
  })
  declare readonly type: MatchType;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 10_000,
    default: 1,
  })
  declare readonly page: number;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 10,
    default: 5,
  })
  declare readonly pageSize: number;
}
