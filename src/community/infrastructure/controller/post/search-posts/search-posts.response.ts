import { ApiProperty } from '@nestjs/swagger';
import { PostResponse } from '#community/infrastructure/controller/post/get-post/get-post.response';

export class PostPageResponse {
  @ApiProperty({ type: [PostResponse] })
  declare readonly items: PostResponse[];

  @ApiProperty({
    type: String,
    nullable: true,
  })
  declare readonly nextCursor: string | null;
}
