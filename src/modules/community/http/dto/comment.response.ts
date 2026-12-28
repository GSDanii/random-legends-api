import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import type { CommentView } from '#/modules/community/application/queries/list-comments.handler';

const commentSchema = z.object({
  id: z.uuid(),
  author: z.object({ id: z.uuid(), username: z.string() }),
  body: z.string(),
  createdAt: z.iso.datetime(),
});

export class CommentPageResponse extends createZodDto(
  z.object({ items: z.array(commentSchema), nextCursor: z.string().nullable() }),
) {}

export const toCommentResponse = ({ createdAt, ...comment }: CommentView) => ({
  ...comment,
  createdAt: createdAt.toISOString(),
});
