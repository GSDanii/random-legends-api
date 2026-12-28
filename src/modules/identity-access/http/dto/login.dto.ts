import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class LoginDto extends createZodDto(
  z.strictObject({ email: z.string(), password: z.string() }),
) {}
