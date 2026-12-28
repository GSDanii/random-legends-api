export interface UnitOfWork {
  /**
   * Runs the work in one transaction, rolled back on any exception.
   * A nested call joins the outer transaction.
   */
  run<T>(work: () => Promise<T>): Promise<T>;
}
