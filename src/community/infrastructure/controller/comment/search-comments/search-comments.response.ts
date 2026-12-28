import { ApiProperty } from '@nestjs/swagger';
import type { CommentView } from '#community/application/comment/search-comments/search-comments.handler';
import { AuthorResponse } from '#community/infrastructure/controller/author.response';

export class CommentResponse {
  @ApiProperty({ format: 'uuid' })
  declare readonly id: string;

  @ApiProperty({ type: AuthorResponse })
  declare readonly author: AuthorResponse;

  @ApiProperty()
  declare readonly body: string;

  @ApiProperty({ format: 'date-time' })
  declare readonly createdAt: string;
}

export class CommentPageResponse {
  @ApiProperty({ type: [CommentResponse] })
  declare readonly items: CommentResponse[];

  @ApiProperty({
    type: String,
    nullable: true,
  })
  declare readonly nextCursor: string | null;
}

export const toCommentResponse = ({ createdAt, ...comment }: CommentView): CommentResponse => ({
  ...comment,
  createdAt: createdAt.toISOString(),
});
