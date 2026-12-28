import Joi from 'joi';
import type { PageCursor } from '#shared/domain/criteria/cursor-page';
import { InvalidCursorException } from '#shared/domain/exception/invalid-cursor.exception';
import { isUuid } from '#shared/domain/lib/is-uuid';

export const cursorPageKeys = {
  cursor: Joi.string().allow('').max(300).optional(),
  limit: Joi.number().integer().min(1).max(50).default(20).optional(),
};

const UTC_INSTANT = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/;
const BASE64URL = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;

// The day has to exist, since Date moves 30 February to March, and PostgreSQL has no year zero.
function isUtcInstant(value: string): boolean {
  if (!UTC_INSTANT.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value.slice(0, 19));
}

const textThat = (accepts: (value: string) => boolean) =>
  Joi.string().custom((value: string, helpers) =>
    accepts(value) ? value : helpers.error('any.invalid'),
  );

const cursorSchema = Joi.object<{ list: string; createdAt: string; id: string }, true>({
  list: Joi.string(),
  createdAt: textThat(isUtcInstant),
  id: textThat(isUuid),
}).prefs({ presence: 'required', convert: false, stripUnknown: true });

/** `list` names the list the cursor belongs to, so another one rejects it. */
export function encodeCursor(list: string, { createdAt, id }: PageCursor): string {
  const payload = { list, createdAt: createdAt.toISOString(), id };
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

/** Without a cursor the list starts from the beginning. */
export function decodeCursor(list: string, cursor: string | undefined): PageCursor | undefined {
  if (cursor === undefined) return undefined;
  const decoded = cursorSchema.required().validate(parse(cursor));
  if (decoded.error || decoded.value.list !== list) {
    throw new InvalidCursorException();
  }
  return { createdAt: new Date(decoded.value.createdAt), id: decoded.value.id };
}

function parse(cursor: string): unknown {
  // Decoding skips the characters it does not know, so they are rejected first.
  if (!BASE64URL.test(cursor)) return undefined;
  try {
    return JSON.parse(Buffer.from(cursor, 'base64url').toString());
  } catch {
    return undefined;
  }
}
