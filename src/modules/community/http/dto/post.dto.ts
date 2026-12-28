import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

// Only the shape: lengths and the rules of a build belong to the domain.
export class PostDto extends createZodDto(
  z.strictObject({
    title: z.string(),
    body: z.string(),
    // Null is how a post without a build is read, so it is accepted back.
    build: z.strictObject({ championId: z.string(), itemIds: z.array(z.int()) }).nullish(),
  }),
) {}
