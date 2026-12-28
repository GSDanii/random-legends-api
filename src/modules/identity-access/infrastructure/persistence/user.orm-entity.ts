import { EntitySchema } from 'typeorm';
import type { UserState } from '#/modules/identity-access/domain/user';

export const userSchema = new EntitySchema<UserState>({
  name: 'User',
  tableName: 'users',
  columns: {
    id: { type: 'uuid', primary: true },
    email: { type: 'varchar', length: 254 },
    username: { type: 'varchar', length: 20 },
    passwordHash: { name: 'password_hash', type: 'text' },
    role: { type: 'varchar', length: 5 },
    createdAt: { name: 'created_at', type: 'timestamptz' },
  },
});
