import { ApiProperty } from '@nestjs/swagger';
import type { UserProfile } from '#user/domain/entity/user.entity';
import { UserRole } from '#user/domain/enum/user-role.enum';

export class UserResponse {
  @ApiProperty({ format: 'uuid' })
  declare readonly id: string;

  @ApiProperty()
  declare readonly email: string;

  @ApiProperty()
  declare readonly username: string;

  @ApiProperty({ enum: UserRole })
  declare readonly role: UserRole;

  @ApiProperty({ format: 'date-time' })
  declare readonly createdAt: string;
}

// Every field is named, so nothing else can leak.
export function toUserResponse({
  id,
  email,
  username,
  role,
  createdAt,
}: UserProfile): UserResponse {
  return { id, email, username, role, createdAt: createdAt.toISOString() };
}
