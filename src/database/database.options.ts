import type { DataSourceOptions } from 'typeorm';
import { migrations } from './migrations';

export function databaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    migrations,
    synchronize: false,
    connectTimeoutMS: 3000,
  };
}
