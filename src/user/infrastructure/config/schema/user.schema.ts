import { EntitySchema } from 'typeorm';
import { User } from '#user/domain/entity/user.entity';

export const userSchema = new EntitySchema<User>({
  name: 'User',
  target: User,
  tableName: 'users',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    email: {
      type: 'varchar',
      length: 254,
    },
    username: {
      type: 'varchar',
      length: 20,
    },
    passwordHash: {
      name: 'password_hash',
      type: 'text',
    },
    role: {
      type: 'varchar',
      length: 5,
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamptz',
    },
  },
});
