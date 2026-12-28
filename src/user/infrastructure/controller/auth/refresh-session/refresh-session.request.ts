import { ApiProperty } from '@nestjs/swagger';

export class RefreshSessionRequest {
  @ApiProperty()
  declare readonly refreshToken: string;
}
