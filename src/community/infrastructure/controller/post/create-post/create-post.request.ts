import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PostBuildRequest {
  @ApiProperty()
  declare readonly championId: string;

  @ApiProperty({ type: 'integer', isArray: true })
  declare readonly itemIds: number[];
}

export class CreatePostRequest {
  @ApiProperty()
  declare readonly title: string;

  @ApiProperty()
  declare readonly body: string;

  // Null is how a post without a build is read, so it is accepted back.
  @ApiPropertyOptional({ type: () => PostBuildRequest, nullable: true })
  declare readonly build?: PostBuildRequest | null | undefined;
}
