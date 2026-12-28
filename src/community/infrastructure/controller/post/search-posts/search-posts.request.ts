import { ApiPropertyOptional } from '@nestjs/swagger';

export class SearchPostsRequest {
  @ApiPropertyOptional({ type: String })
  declare readonly championId?: string | undefined;

  @ApiPropertyOptional({
    type: String,
    maxLength: 300,
  })
  declare readonly cursor?: string | undefined;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 1,
    maximum: 50,
    default: 20,
  })
  declare readonly limit: number;
}
