// Entry point for the TypeORM CLI, run against the compiled output.
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { loadDatabaseUrl } from '#/config/env';
import { databaseOptions } from './database.options';

export default new DataSource({
  ...databaseOptions(loadDatabaseUrl()),
  entities: [
    join(__dirname, '../{champion,user,community,player}/infrastructure/config/schema/*.schema.js'),
  ],
});
