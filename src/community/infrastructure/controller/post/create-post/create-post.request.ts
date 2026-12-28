import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PostBuildRequest {
  @ApiProperty()
  declare readonly championId: string;

  @ApiProperty({
    type: 'integer',
    isArray: true,
  })
  declare readonly itemIds: number[];
}

export class CreatePostRequest {
  @ApiProperty()
  declare readonly title: string;

  @ApiProperty()
  declare readonly body: string;

  @ApiPropertyOptional({
    type: () => PostBuildRequest,
    nullable: true,
  })
  declare readonly build?: PostBuildRequest | null | undefined;
}
