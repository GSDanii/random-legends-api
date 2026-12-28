import type { DataSource } from 'typeorm';

/** Empties every table, refusing to touch anything but a test database. */
export async function resetDatabase(dataSource: DataSource): Promise<void> {
  const [current] = await dataSource.query<{ name: string }[]>('SELECT current_database() AS name');
  if (!current?.name.endsWith('_test')) {
    throw new Error('Refusing to empty a database whose name does not end in _test');
  }

  const tables = await dataSource.query<{ name: string }[]>(
    `SELECT quote_ident(tablename) AS name FROM pg_tables
     WHERE schemaname = 'public' AND tablename <> 'migrations'`,
  );
  if (tables.length === 0) return;
  await dataSource.query(`TRUNCATE ${tables.map((table) => table.name).join(', ')} CASCADE`);
}

/**
 * Runs the queries one at a time and publishes version 9.9.9 after each, as a synchronisation
 * finishing between two of them would. The previous version is restored afterwards.
 */
export async function withNewVersionAfterEachQuery(
  dataSource: DataSource,
  work: () => Promise<void>,
): Promise<void> {
  const { manager } = dataSource;
  const query = manager.query.bind(manager);
  const [synced] = await query<{ version: string }[]>('SELECT version FROM catalog_sync');
  const publish = (version: string | undefined) =>
    query('UPDATE catalog_sync SET version = $1', [version]);
  let previous: Promise<unknown> = Promise.resolve();
  const spy = jest.spyOn(manager, 'query').mockImplementation((sql, parameters) => {
    const turn = previous;
    const result = (async () => {
      await turn;
      const rows = await query<unknown>(sql, parameters);
      await publish('9.9.9');
      return rows;
    })();
    previous = result;
    return result;
  });
  try {
    await work();
  } finally {
    spy.mockRestore();
    await publish(synced?.version);
  }
}

/** Deletes the row in a transaction that commits once the request is waiting for it. */
export async function whileBeingDeleted<T>(
  dataSource: DataSource,
  table: 'posts' | 'comments',
  id: string,
  send: () => Promise<T>,
): Promise<T> {
  const runner = dataSource.createQueryRunner();
  try {
    await runner.startTransaction();
    await runner.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
    const pending = send();
    for (let attempt = 0; attempt < 500; attempt += 1) {
      const waiting = await dataSource.query<unknown[]>(
        `SELECT 1 FROM pg_stat_activity
         WHERE datname = current_database() AND wait_event_type = 'Lock'`,
      );
      if (waiting.length > 0) break;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    await runner.commitTransaction();
    return await pending;
  } finally {
    await runner.release();
  }
}
