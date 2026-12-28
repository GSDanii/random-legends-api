import { z } from 'zod';
import type { PageCursor } from '#/building-blocks/application/cursor-page';
import { AppError } from '#/building-blocks/domain/app-error';

export const cursorPageShape = {
  cursor: z.string().max(300).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
};

const cursorSchema = z.object({
  list: z.string(),
  // PostgreSQL has no year zero.
  createdAt: z.iso.datetime().refine((value) => !value.startsWith('0000')),
  id: z.uuid(),
});

export class InvalidCursorError extends AppError {
  constructor() {
    super('validation', 'invalid_cursor', 'The cursor is not valid for this list');
  }
}

/** `list` names the list the cursor belongs to, so another one rejects it. */
export function encodeCursor(list: string, { createdAt, id }: PageCursor): string {
  const payload = { list, createdAt: createdAt.toISOString(), id };
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

/** Without a cursor the list starts from the beginning. */
export function decodeCursor(list: string, cursor: string | undefined): PageCursor | undefined {
  if (cursor === undefined) return undefined;
  const decoded = cursorSchema.safeParse(parse(cursor));
  if (!decoded.success || decoded.data.list !== list) {
    throw new InvalidCursorError();
  }
  return { createdAt: new Date(decoded.data.createdAt), id: decoded.data.id };
}

function parse(cursor: string): unknown {
  // Decoding skips the characters it does not know, so they are rejected first.
  if (!z.base64url().safeParse(cursor).success) return undefined;
  try {
    return JSON.parse(Buffer.from(cursor, 'base64url').toString());
  } catch {
    return undefined;
  }
}
