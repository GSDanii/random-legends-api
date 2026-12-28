import { EntitySchema } from 'typeorm';
import { Session } from '#user/domain/entity/session.entity';

export const sessionSchema = new EntitySchema<Session>({
  name: 'Session',
  target: Session,
  tableName: 'sessions',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    userId: {
      name: 'user_id',
      type: 'uuid',
    },
    createdAt: {
      name: 'created_at',
      type: 'timestamptz',
    },
    expiresAt: {
      name: 'expires_at',
      type: 'timestamptz',
    },
    revokedAt: {
      name: 'revoked_at',
      type: 'timestamptz',
      nullable: true,
    },
  },
});
