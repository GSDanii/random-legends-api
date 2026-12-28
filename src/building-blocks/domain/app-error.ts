export type AppErrorKind = 'validation' | 'unauthorized' | 'forbidden' | 'not-found' | 'conflict';

export interface AppError {
  readonly kind: AppErrorKind;
  /** Stable identifier that clients can rely on. */
  readonly code: string;
  /** English text sent to clients as the problem detail, so it must never carry user data. */
  readonly message: string;
}
