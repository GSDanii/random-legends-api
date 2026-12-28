import type { MigrationInterface } from 'typeorm';
import { CreateIdentityAccess1798416000000 } from './1798416000000-create-identity-access';

// Listed explicitly so the app, the CLI and the tests load exactly the same set.
export const migrations: (new () => MigrationInterface)[] = [CreateIdentityAccess1798416000000];
