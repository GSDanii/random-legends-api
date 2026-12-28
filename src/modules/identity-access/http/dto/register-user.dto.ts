import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class RegisterUserDto extends createZodDto(
  z.strictObject({ email: z.string(), username: z.string(), password: z.string() }),
) {}
