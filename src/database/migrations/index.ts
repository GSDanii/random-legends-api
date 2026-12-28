import type { MigrationInterface } from 'typeorm';
import { CreateIdentityAccess1798416000000 } from './1798416000000-create-identity-access';
import { CreateChampions1798420000000 } from './1798420000000-create-champions';

// Listed explicitly so the app, the CLI and the tests load exactly the same set.
export const migrations: (new () => MigrationInterface)[] = [
  CreateIdentityAccess1798416000000,
  CreateChampions1798420000000,
];
