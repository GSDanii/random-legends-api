import { ApiPropertyOptional } from '@nestjs/swagger';

export class SearchFavouriteChampionsRequest {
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
