import { ApiProperty } from '@nestjs/swagger';

export class AuthorResponse {
  @ApiProperty({ format: 'uuid' })
  declare readonly id: string;

  @ApiProperty()
  declare readonly username: string;
}
