import { AsyncLocalStorage } from 'node:async_hooks';
import type { DataSource, EntityManager } from 'typeorm';
import type { UnitOfWork } from '../application/unit-of-work';
import type { Result } from '../domain/result';

export class TypeOrmUnitOfWork implements UnitOfWork {
  private readonly transaction = new AsyncLocalStorage<EntityManager>();

  constructor(private readonly dataSource: DataSource) {}

  /** Repositories must go through this manager to take part in the current transaction. */
  get manager(): EntityManager {
    return this.transaction.getStore() ?? this.dataSource.manager;
  }

  async run<T, E>(work: () => Promise<Result<T, E>>): Promise<Result<T, E>> {
    if (this.transaction.getStore()) return work();

    let failure: Result<T, E> | undefined;
    try {
      return await this.dataSource.transaction((manager) =>
        this.transaction.run(manager, async () => {
          const result = await work();
          if (!result.ok) {
            failure = result;
            // TypeORM only rolls back when the callback throws.
            throw new Error('Rollback requested by a failed result');
          }
          return result;
        }),
      );
    } catch (error) {
      if (failure) return failure;
      throw error;
    }
  }
}
