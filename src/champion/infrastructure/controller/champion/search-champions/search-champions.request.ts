import { ApiPropertyOptional } from '@nestjs/swagger';
import { ChampionTag } from '#champion/domain/enum/champion-tag.enum';

export class SearchChampionsRequest {
  @ApiPropertyOptional({ enum: ChampionTag })
  declare readonly tag?: ChampionTag | undefined;

  @ApiPropertyOptional({
    type: String,
    maxLength: 50,
  })
  declare readonly search?: string | undefined;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: Number.MAX_SAFE_INTEGER,
    default: 1,
  })
  declare readonly page: number;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  declare readonly pageSize: number;
}
