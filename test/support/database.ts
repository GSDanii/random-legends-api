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
