import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import type { PostView } from '#/modules/community/application/queries/post-view';

const postSchema = z.object({
  id: z.uuid(),
  author: z.object({ id: z.uuid(), username: z.string() }),
  title: z.string(),
  body: z.string(),
  build: z
    .object({
      champion: z.object({ id: z.string(), name: z.string(), imageUrl: z.url() }),
      items: z.array(z.object({ id: z.int(), name: z.string(), imageUrl: z.url() })),
    })
    .nullable(),
  commentCount: z.int(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export class PostResponse extends createZodDto(postSchema) {}

export class PostPageResponse extends createZodDto(
  z.object({ items: z.array(postSchema), nextCursor: z.string().nullable() }),
) {}

export const toPostResponse = ({ createdAt, updatedAt, ...post }: PostView) => ({
  ...post,
  createdAt: createdAt.toISOString(),
  updatedAt: updatedAt.toISOString(),
});
