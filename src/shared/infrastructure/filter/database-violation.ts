import { QueryFailedError } from 'typeorm';

// The only constraints two concurrent requests can break after their handlers have checked.
const RACE_CONSTRAINTS = new Set([
  'users_email_key',
  'users_username_lower_key',
  'comments_post_id_fkey',
  // The linked account changed while its matches were being downloaded.
  'player_matches_user_id_puuid_fkey',
]);

// The columns that hold the user of the token.
const TOKEN_USER_CONSTRAINT = /_(user|author)_id_fkey$/;

const UNIQUE_VIOLATION = '23505';
const FOREIGN_KEY_VIOLATION = '23503';

/**
 * What a violation means to the client: two requests raced, or the user of a still valid token is
 * gone. Any other one is a bug.
 */
export function databaseViolation(error: unknown): 'conflict' | 'user-gone' | null {
  if (!(error instanceof QueryFailedError)) return null;
  const driverError: unknown = error.driverError;
  if (typeof driverError !== 'object' || driverError === null) return null;
  if (!('code' in driverError) || !('constraint' in driverError)) return null;
  const { code, constraint } = driverError;
  if (code !== UNIQUE_VIOLATION && code !== FOREIGN_KEY_VIOLATION) return null;
  if (typeof constraint !== 'string') return null;
  if (code === FOREIGN_KEY_VIOLATION && TOKEN_USER_CONSTRAINT.test(constraint)) return 'user-gone';
  return RACE_CONSTRAINTS.has(constraint) ? 'conflict' : null;
}
