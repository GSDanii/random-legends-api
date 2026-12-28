import { ApiProperty } from '@nestjs/swagger';

export class LoginRequest {
  @ApiProperty()
  declare readonly email: string;

  @ApiProperty()
  declare readonly password: string;
}
