import type { AppError } from '../building-blocks/domain/app-error';

/** Thrown by controllers to hand a failed result over to the error filter. */
export class AppErrorException extends Error {
  constructor(readonly error: AppError) {
    super(error.message);
  }
}
