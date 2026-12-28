export type AppErrorKind =
  'validation' | 'unauthorized' | 'forbidden' | 'not-found' | 'conflict' | 'unavailable';

export interface AppError {
  readonly kind: AppErrorKind;
  /** Stable identifier that clients can rely on. */
  readonly code: string;
  /** English text sent to clients as the problem detail, so it must never carry user data. */
  readonly message: string;
}

/** Shared by every context that can find that the user of a token is gone. */
export const unauthenticated: AppError = {
  kind: 'unauthorized',
  code: 'unauthenticated',
  message: 'A valid access token is required',
};
