import { QueryFailedError } from 'typeorm';
import { z } from 'zod';
import type { AppError } from '#/building-blocks/domain/app-error';

const violationSchema = z.object({ constraint: z.string() });

/** The business error of the constraint a query broke. Any other error is returned untouched. */
export function translateViolation(
  error: unknown,
  errorByConstraint: ReadonlyMap<string, new () => AppError>,
): unknown {
  if (!(error instanceof QueryFailedError)) return error;
  const violation = violationSchema.safeParse(error.driverError);
  const Known = violation.success ? errorByConstraint.get(violation.data.constraint) : undefined;
  return Known ? new Known() : error;
}
