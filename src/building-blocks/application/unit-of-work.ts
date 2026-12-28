import type { Result } from '../domain/result';

export interface UnitOfWork {
  /**
   * Runs the work in one transaction, rolled back on a failed result or an exception.
   * A nested call joins the outer transaction.
   */
  run<T, E>(work: () => Promise<Result<T, E>>): Promise<Result<T, E>>;
}
