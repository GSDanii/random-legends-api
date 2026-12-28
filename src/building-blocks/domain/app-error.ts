export type AppErrorKind =
  'validation' | 'unauthorized' | 'forbidden' | 'not-found' | 'conflict' | 'unavailable';

/** A failure the client can cause or has to know about. Anything else is unexpected. */
export abstract class AppError extends Error {
  protected constructor(
    readonly kind: AppErrorKind,
    /** Stable identifier that clients can rely on. */
    readonly code: string,
    /** English text sent to clients as the problem detail, so it must never carry user data. */
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** Shared by every context that can find that the user of a token is gone. */
export class UnauthenticatedError extends AppError {
  constructor() {
    super('unauthorized', 'unauthenticated', 'A valid access token is required');
  }
}
