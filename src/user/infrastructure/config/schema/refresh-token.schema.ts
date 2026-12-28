import { EntitySchema } from 'typeorm';
import { RefreshToken } from '#user/domain/entity/refresh-token.entity';

export const refreshTokenSchema = new EntitySchema<RefreshToken>({
  name: 'RefreshToken',
  target: RefreshToken,
  tableName: 'refresh_tokens',
  columns: {
    id: {
      type: 'uuid',
      primary: true,
    },
    sessionId: {
      name: 'session_id',
      type: 'uuid',
    },
    tokenHash: {
      name: 'token_hash',
      type: 'char',
      length: 64,
    },
    expiresAt: {
      name: 'expires_at',
      type: 'timestamptz',
    },
    consumedAt: {
      name: 'consumed_at',
      type: 'timestamptz',
      nullable: true,
    },
  },
});
