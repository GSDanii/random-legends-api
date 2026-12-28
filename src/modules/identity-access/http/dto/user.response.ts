import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { USER_ROLES } from '#/modules/identity-access/domain/user-role';

export class UserResponse extends createZodDto(
  z.object({
    id: z.uuid(),
    email: z.string(),
    username: z.string(),
    role: z.enum(USER_ROLES),
    createdAt: z.iso.datetime(),
  }),
) {}

export function toUserResponse(user: {
  id: string;
  email: string;
  username: string;
  role: (typeof USER_ROLES)[number];
  createdAt: Date;
}) {
  const { id, email, username, role, createdAt } = user;
  return { id, email, username, role, createdAt: createdAt.toISOString() };
}
