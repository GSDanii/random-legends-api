import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class CommentDto extends createZodDto(z.strictObject({ body: z.string() })) {}
