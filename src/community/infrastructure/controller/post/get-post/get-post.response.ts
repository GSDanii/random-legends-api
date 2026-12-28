import { ApiProperty } from '@nestjs/swagger';
import type { PostView } from '#community/application/post/post-view-builder.service';
import { AuthorResponse } from '#community/infrastructure/controller/author.response';

export class PostChampionResponse {
  @ApiProperty()
  declare readonly id: string;

  @ApiProperty()
  declare readonly name: string;

  @ApiProperty({ format: 'uri' })
  declare readonly imageUrl: string;
}

export class PostItemResponse {
  @ApiProperty({ type: 'integer' })
  declare readonly id: number;

  @ApiProperty()
  declare readonly name: string;

  @ApiProperty({ format: 'uri' })
  declare readonly imageUrl: string;
}

export class PostBuildResponse {
  @ApiProperty({ type: PostChampionResponse })
  declare readonly champion: PostChampionResponse;

  @ApiProperty({ type: [PostItemResponse] })
  declare readonly items: PostItemResponse[];
}

export class PostResponse {
  @ApiProperty({ format: 'uuid' })
  declare readonly id: string;

  @ApiProperty({ type: AuthorResponse })
  declare readonly author: AuthorResponse;

  @ApiProperty()
  declare readonly title: string;

  @ApiProperty()
  declare readonly body: string;

  @ApiProperty({
    type: PostBuildResponse,
    nullable: true,
  })
  declare readonly build: PostBuildResponse | null;

  @ApiProperty({ type: 'integer' })
  declare readonly commentCount: number;

  @ApiProperty({ format: 'date-time' })
  declare readonly createdAt: string;

  @ApiProperty({ format: 'date-time' })
  declare readonly updatedAt: string;
}

export const toPostResponse = ({ createdAt, updatedAt, ...post }: PostView): PostResponse => ({
  ...post,
  createdAt: createdAt.toISOString(),
  updatedAt: updatedAt.toISOString(),
});
