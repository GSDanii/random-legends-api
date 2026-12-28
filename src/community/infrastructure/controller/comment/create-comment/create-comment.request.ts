import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentRequest {
  @ApiProperty()
  declare readonly body: string;
}
