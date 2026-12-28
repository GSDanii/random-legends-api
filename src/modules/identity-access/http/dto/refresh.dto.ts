import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class RefreshDto extends createZodDto(z.strictObject({ refreshToken: z.string() })) {}
