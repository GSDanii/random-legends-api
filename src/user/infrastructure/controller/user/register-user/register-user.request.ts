import { ApiProperty } from '@nestjs/swagger';

export class RegisterUserRequest {
  @ApiProperty()
  declare readonly email: string;

  @ApiProperty()
  declare readonly username: string;

  @ApiProperty()
  declare readonly password: string;
}
