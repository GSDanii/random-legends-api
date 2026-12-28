import { QueryFailedError } from 'typeorm';

interface PostgresError extends Error {
  readonly code?: string;
  readonly constraint?: string;
}

const RACE_CONSTRAINTS = new Set([
  'users_email_key',
  'users_username_lower_key',
  'comments_post_id_fkey',
  'player_matches_user_id_puuid_fkey',
]);

const TOKEN_USER_CONSTRAINT = /_(user|author)_id_fkey$/;

const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';

const isQueryFailure = (error: Error): error is QueryFailedError<PostgresError> =>
  error instanceof QueryFailedError;

export function classifyDatabaseViolation(error: Error): 'conflict' | 'user-gone' | null {
  if (!isQueryFailure(error)) return null;
  const { code, constraint } = error.driverError;
  if (code !== UNIQUE_VIOLATION && code !== FOREIGN_KEY_VIOLATION) return null;
  if (constraint === undefined) return null;
  if (code === FOREIGN_KEY_VIOLATION && TOKEN_USER_CONSTRAINT.test(constraint)) return 'user-gone';
  return RACE_CONSTRAINTS.has(constraint) ? 'conflict' : null;
}
